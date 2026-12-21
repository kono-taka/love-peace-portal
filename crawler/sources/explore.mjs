// explore:frontier — every night, look somewhere this site has not looked yet (たか 2026-12-13:
// 「未調査の領域を探索するようにしてほしい」). The fixed sources repeat the same searches and by
// 2026-12-12 found ~10 new traces a night out of ~25,000 read.
//
// The explorer keeps a frontier of Wikidata concepts and walks it a little each night:
//   A  seeds: peace, love and a few close concepts
//   B  concepts under them (subclass of / facet of / part of, up to 3 steps), rebuilt weekly
//   C  classes whose own name contains a peace/love word, in every language Wikidata has a
//      word for peace or love in (the words are read from the labels of peace and love)
// For each concept it asks Wikidata which items have it as main subject, genre, field of work,
// namesake, depicted subject or type ("probes"), oldest-checked first; a probe is asked again
// after 30 days. Only items not already in the database are read and added, marked
// raw.found_by, so a probe that turns out off-topic can be hidden or removed as one group.
//
// Database size (free tier 500 MB): at most EXPLORE_NIGHT_CAP new entries a night and
// EXPLORE_TOTAL_CAP in all, until たか decides otherwise. report:explore runs the same walk
// without writing, to estimate what each probe would add and its size.
import { db, getJSON, getCursor, sleep } from "../lib.mjs";
import { SPARQL, LABEL_TERMS, searchIds, ingest } from "./wikidata.mjs";

const API = "https://www.wikidata.org/w/api.php";
const NIGHT_CAP = Number(process.env.EXPLORE_NIGHT_CAP ?? 2000);
const TOTAL_CAP = Number(process.env.EXPLORE_TOTAL_CAP ?? 20000);
const NIGHT_MINUTES = Number(process.env.EXPLORE_MINUTES ?? 45);
const REVISIT_DAYS = 30;
const FRONTIER_DAYS = 7;

// peace, love and close concepts. Fixed ids: looking them up by English name matched
// "reconciliation" to record linkage (2026-12-13 dry run).
const SEEDS = {
  Q454: "peace", Q316: "love", Q76611: "nonviolence", Q58848: "pacifism", Q139812077: "peacebuilding",
  Q238651: "world peace", Q2615915: "inner peace", Q491: "friendship", Q1412160: "compassion", Q708312: "peace movement",
};
// Words that also mean something else common (мир = world, pokój = room, fred = the name Fred).
const AMBIGUOUS = new Set(["мир", "мір", "fred", "pokój", "mir"].map((w) => w.toLowerCase()));
const CONCEPT_PROBES = ["P921", "P136", "P101", "P138", "P180", "P31"];
const CLASS_PROBES = ["P31"];

async function sparql(q) {
  const r = await getJSON(`${SPARQL}?format=json&query=${encodeURIComponent(q)}`);
  return r.results.bindings;
}

const seedConcepts = () => Object.entries(SEEDS).map(([q, label]) => ({ q, label, why: "seed" }));

async function conceptsUnder(seeds) {
  const values = seeds.map((s) => `wd:${s.q}`).join(" ");
  // One step only. Deeper subclass chains reached far from peace and love (surgical nurse,
  // digital abuse … in the 2026-12-13 dry run), and the deeper paths timed out.
  const rows = [];
  for (const path of ["wdt:P279", "wdt:P1269", "wdt:P361"]) {
    try {
      rows.push(...await sparql(`SELECT DISTINCT ?c ?cLabel WHERE { VALUES ?seed { ${values} } ?c ${path} ?seed . SERVICE wikibase:label { bd:serviceParam wikibase:language "ja,en". } } LIMIT 3000`));
    } catch (e) { console.error(`explore: concepts under the seeds by ${path} failed`, e?.message ?? e); }
    await sleep(2000);
  }
  return rows.map((b) => ({ q: b.c.value.split("/").pop(), label: b.cLabel?.value, why: "under" }));
}

// Every language's word for peace and love, from the labels of the two items.
async function wordsFromLabels() {
  const r = await getJSON(`${API}?action=wbgetentities&format=json&props=labels&ids=Q454|Q316`);
  const words = new Map();
  for (const ent of Object.values(r.entities ?? {})) {
    for (const [lang, l] of Object.entries(ent.labels ?? {})) {
      const w = l.value.trim();
      if (w.length < 3 || /\s/.test(w) || AMBIGUOUS.has(w.toLowerCase())) continue;
      if (!/^[a-z]{2,3}$/.test(lang)) continue; // skip variants such as zh-hant, en-gb
      words.set(`${lang}:${w}`, { lang, w });
    }
  }
  for (const [lang, terms] of Object.entries(LABEL_TERMS)) {
    for (const w of terms) if (!AMBIGUOUS.has(w.toLowerCase()) && w !== "harmony") words.set(`${lang}:${w}`, { lang, w });
  }
  return [...words.values()];
}

async function classesNamed(words, deadline) {
  const out = new Map();
  for (const { lang, w } of words) {
    if (Date.now() > deadline) break;
    let n = 0;
    // Search is rate-limited (429 after ~100 quick searches on 2026-12-13): pace it, and on a
    // refusal wait and go on with the next word rather than lose the whole frontier.
    try {
      for await (const ids of searchIds(`haswbstatement:P279 inlabel:${w}@${lang}`)) {
        for (const q of ids) if (!out.has(q)) out.set(q, { q, why: `class:${lang}:${w}` });
        if ((n += ids.length) >= 1000) break;
      }
    } catch (e) { console.error(`explore: classes named ${lang}:${w} skipped`, e?.message ?? e); await sleep(30000); }
    await sleep(1500);
  }
  return [...out.values()];
}

async function buildFrontier(deadline) {
  const seeds = seedConcepts();
  const under = await conceptsUnder(seeds);
  const words = await wordsFromLabels();
  const classes = await classesNamed(words, deadline);
  const seen = new Set();
  const frontier = [];
  for (const c of [...seeds, ...under, ...classes]) if (!seen.has(c.q)) { seen.add(c.q); frontier.push(c); }
  console.log(`explore: frontier ${frontier.length} concepts (seeds ${seeds.length}, under ${under.length}, named classes ${classes.length}; ${words.length} words)`);
  for (const c of under) console.log(`  under ${c.q} ${c.label ?? ""}`);
  return frontier;
}

// Probes in the order they should be asked: never asked first (seeds, then concepts under them,
// then named classes), then the ones asked longest ago, once 30 days have passed.
function probes(frontier, done) {
  const now = Date.now();
  const list = [];
  frontier.forEach((c, i) => {
    for (const p of c.why.startsWith("class:") ? CLASS_PROBES : CONCEPT_PROBES) {
      const k = `${c.q}|${p}`;
      const d = done[k];
      if (d && now - Date.parse(d.at) < REVISIT_DAYS * 86400000) continue;
      list.push({ c, p, k, at: d ? Date.parse(d.at) : -1, i });
    }
  });
  return list.sort((a, b) => a.at - b.at || a.i - b.i);
}

async function notInDb(ids) {
  const have = new Set();
  for (let i = 0; i < ids.length; i += 100) {
    const keys = ids.slice(i, i + 100).map((q) => `wikidata:${q}`);
    const { data, error } = await db.from("entries").select("source_key").in("source_key", keys);
    if (error) throw error;
    for (const r of data) have.add(r.source_key);
  }
  return ids.filter((q) => !have.has(`wikidata:${q}`));
}

async function walk(run, { dry }) {
  const start = Date.now();
  // The report workflow stops at 60 minutes, frontier included.
  const deadline = start + (dry ? 35 : NIGHT_MINUTES) * 60000;
  const cur = (await getCursor(run.sourceKey)) ?? {};
  const state = { frontier: cur.frontier ?? [], frontierAt: cur.frontierAt ?? null, done: cur.done ?? {}, added: cur.added ?? 0 };
  if (dry || !state.frontierAt || start - Date.parse(state.frontierAt) > FRONTIER_DAYS * 86400000) {
    // Keep last week's concepts too: when a part of the rebuild fails (query.wikidata.org
    // answered 403 for a few minutes on 2026-12-21), its concepts are not lost.
    const fresh = await buildFrontier(start + 15 * 60000);
    const have = new Set(fresh.map((c) => c.q));
    state.frontier = [...fresh, ...state.frontier.filter((c) => !have.has(c.q))];
    state.frontierAt = new Date().toISOString();
  }
  const room = dry ? Infinity : Math.max(0, Math.min(NIGHT_CAP, TOTAL_CAP - state.added));
  if (!room) console.log(`explore: total cap reached (${state.added} of ${TOTAL_CAP}); only the frontier was refreshed`);
  const todo = probes(state.frontier, state.done);
  console.log(`explore: ${todo.length} probes waiting; room tonight ${room}`);
  let asked = 0, bytes0 = 0;
  for (const t of todo) {
    if (Date.now() > deadline || run.inserted >= room) break;
    const before = run.inserted;
    let found = 0, fresh = 0;
    try {
      for await (const ids of searchIds(`haswbstatement:${t.p}=${t.c.q}`)) {
        found += ids.length;
        const ids2 = await notInDb(ids);
        fresh += ids2.length;
        const left = room - run.inserted;
        if (ids2.length && left > 0) await ingest(run, ids2.slice(0, left), null, { extraRaw: { found_by: `explore:${t.c.q}|${t.p}` }, dry });
        if (run.inserted >= room || Date.now() > deadline) break;
      }
    } catch (e) {
      // Left unmarked, so it is asked again next night.
      console.error(`explore: ${t.k} skipped`, e?.message ?? e);
      await sleep(30000);
      continue;
    }
    await sleep(1000);
    const added = run.inserted - before;
    state.done[t.k] = { at: new Date().toISOString(), found, added };
    asked++;
    if (found || dry) console.log(`  ${t.c.q} ${t.p} ${t.c.label ?? ""} (${t.c.why}): ${found} found, ${fresh} not yet here, ${added} ${dry ? "would be added" : "added"}${dry ? `, ~${Math.round(((run.bytes ?? 0) - bytes0) / 1024)} KB` : ""}`);
    bytes0 = run.bytes ?? 0;
  }
  state.added += dry ? 0 : run.inserted;
  console.log(`explore: ${asked} probes asked, ${run.inserted} ${dry ? "would be added" : "added"} (all-time ${state.added}); ${todo.length - asked} probes left`);
  if (dry) console.log(`explore: rows JSON ~${Math.round((run.bytes ?? 0) / 1024 / 1024 * 10) / 10} MB before indexes`);
  return dry ? undefined : state;
}

export const crawl = (run) => walk(run, { dry: false });
export const dryRun = (run) => walk(run, { dry: true });
