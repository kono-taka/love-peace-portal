// Mottos, missions and purposes that name peace or love.
// Source 1 (here): Wikidata "motto text" (P1451) on organisations, universities,
// cities, states … filtered for peace/love words in many languages.
// One entry per holder (2026-12-01: one per motto text listed Djibouti four times, once
// per translation of the same motto). Every motto text is kept verbatim in raw.mottos;
// each site language shows the motto in that language when there is one.
// The entry has no date: the holder's founding or birth date is not the motto's date.
// The entry title is the holder's name in each site language.
import { db, getJSON, sleep, upsertMany } from "../lib.mjs";
import { LANGS, toEntry } from "./wikidata.mjs";

const WORDS = [
  "peace", "love", "paix", "amour", "paz", "amor", "frieden", "liebe", "(^|[^a-z])pace([^a-z]|$)", "pax", "caritas", "amor",
  "vrede", "liefde", "мир", "любовь", "平和", "愛", "和平", "爱", "평화", "사랑", "سلام", "حب", "שלום", "אהבה",
  "शांति", "प्रेम", "barış", "sevgi", "hòa bình", "damai", "cinta", "amani", "upendo",
];
const SPARQL = `SELECT ?item ?motto WHERE {
  ?item wdt:P1451 ?motto .
  FILTER(REGEX(LCASE(STR(?motto)), "${WORDS.join("|")}"))
}`;

export async function crawl(run) {
  const r = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(SPARQL)}`);
  const pairs = r.results.bindings.map((b) => ({
    id: b.item.value.split("/").pop(),
    motto: b.motto.value,
    lang: b.motto["xml:lang"] ?? null,
  }));
  const byHolder = new Map();
  for (const p of pairs) {
    if (!byHolder.has(p.id)) byHolder.set(p.id, []);
    const list = byHolder.get(p.id);
    if (!list.some((x) => x.motto === p.motto)) list.push({ motto: p.motto, lang: p.lang });
  }
  const ids = [...byHolder.keys()];
  const done = new Set();
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|descriptions|claims&languages=${LANGS.join("|")}&ids=${batch.join("|")}`);
    const rows = [];
    for (const id of batch) {
      const ent = j.entities?.[id];
      if (!ent || ent.missing !== undefined) continue;
      run.fetched++;
      const base = toEntry(ent, "org");
      if (!base) continue;
      const mottos = byHolder.get(id);
      rows.push({
        ...base,
        source_key: `wikidata-motto:${id}`,
        wikidata_id: null, // the holder keeps its own wikidata:Q… entry; this one is the motto
        category: "words",
        media: "text",
        year_start: null, date_iso: null, date_kind: null, approx: false,
        raw: { kind: "motto", mottos, motto: mottos[0].motto, motto_lang: mottos[0].lang, holder: id, holder_types: base.raw.types },
        texts: base.texts.map((t) => ({ ...t, summary: mottoIn(mottos, t.lang) })),
        sources: [{ url: `https://www.wikidata.org/wiki/${id}#P1451`, title: "motto text (P1451)", publisher: "Wikidata (CC0)", kind: "dataset", method: "crawler:wikidata-motto" }],
      });
    }
    await upsertMany(run, rows);
    for (const r of rows) done.add(r.raw.holder);
    await sleep(300);
  }
  await dropPerTextRows(done);
}

// The motto in a site language (zh-hant → zh, en-us → en), else in English, else the first one.
const base = (l) => (l ?? "").split("-")[0];
function mottoIn(mottos, lang) {
  return (mottos.find((m) => base(m.lang) === lang) ?? mottos.find((m) => base(m.lang) === "en") ?? mottos[0]).motto;
}

// Rows from the old one-per-text keys (wikidata-motto:Q…:hash) are replaced by the
// one-per-holder rows above. A holder whose old row was hidden (removal request …) stays hidden.
async function dropPerTextRows(done) {
  const all = [];
  for (;;) {
    const { data, error } = await db.from("entries").select("id, source_key, status, raw->>hidden_reason")
      .like("source_key", "wikidata-motto:%:%").order("id").range(all.length, all.length + 999);
    if (error) throw error;
    all.push(...data);
    if (data.length < 1000) break;
  }
  // Only holders that now have their one row (a holder whose motto left Wikidata keeps its old rows).
  const old = all.filter((r) => done.has(r.source_key.split(":")[1]));
  const hidden = new Map(old.filter((r) => r.status === "hidden").map((r) => [r.source_key.split(":")[1], r.hidden_reason ?? "hidden"]));
  for (const [holder, reason] of hidden) {
    const { data } = await db.from("entries").select("id, raw").eq("source_key", `wikidata-motto:${holder}`).maybeSingle();
    if (!data) continue;
    const { error } = await db.from("entries").update({ status: "hidden", raw: { ...(data.raw ?? {}), hidden_reason: reason } }).eq("id", data.id);
    if (error) throw error;
  }
  for (let i = 0; i < old.length; i += 100) {
    const { error } = await db.from("entries").delete().in("id", old.slice(i, i + 100).map((r) => r.id));
    if (error) throw error;
  }
  console.log(`mottos: ${old.length} per-text rows replaced by one row per holder`);
}
