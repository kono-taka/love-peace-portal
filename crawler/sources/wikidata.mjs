// Wikidata crawler. Two kinds of source:
//   * SPARQL sources: a query returning item ids (exact sets, e.g. laureates).
//   * Search sources: Wikidata full-text search (CirrusSearch), e.g. every item
//     whose label contains "peace"/"平和"/… in a language, or every item whose
//     main subject is peace or love. Search pages stop at 10,000 per query, so
//     sources are split by language/term.
// Details (labels in every language, dates, coordinates, image) come from
// wbgetentities, so adding a site language needs no query change.
// Add sources freely: collection is meant to keep growing.
import { getJSON, sleep, upsertMany } from "../lib.mjs";

export const LANGS = ["ja", "en", "zh", "ko", "es", "fr", "pt", "ar"];

export const SPARQL_SOURCES = {
  "wikidata:nobel-peace-laureates": {
    description: "Nobel Peace Prize laureates (people and organisations)",
    category: null,
    sparql: `SELECT DISTINCT ?item WHERE { ?item wdt:P166 wd:Q35637 . }`,
  },
  "wikidata:peace-treaties": {
    description: "Items that are an instance of peace treaty (or a subclass)",
    category: "treaty",
    sparql: `SELECT DISTINCT ?item WHERE { ?item wdt:P31/wdt:P279* wd:Q625298 . }`,
  },
};

const LABEL_TERMS = {
  en: ["peace", "love", "nonviolence", "pacifism", "reconciliation", "harmony"],
  ja: ["平和", "愛", "非暴力", "和解"],
  zh: ["和平", "爱", "愛"],
  ko: ["평화", "사랑"],
  es: ["paz", "amor"],
  fr: ["paix", "amour"],
  pt: ["paz", "amor"],
  ar: ["سلام", "حب"],
  de: ["Frieden", "Liebe"],
  ru: ["мир", "любовь"],
  hi: ["शांति", "प्रेम"],
};

export const SEARCH_SOURCES = {
  "wikidata:subject-peace": { description: "Items whose main subject (P921) is peace", query: "haswbstatement:P921=Q454" },
  "wikidata:subject-love": { description: "Items whose main subject (P921) is love", query: "haswbstatement:P921=Q316" },
  ...Object.fromEntries(
    Object.entries(LABEL_TERMS).flatMap(([lang, terms]) =>
      terms.map((t) => [`wikidata:label:${lang}:${t}`, { description: `Items whose ${lang} label contains “${t}”`, query: `inlabel:${t}@${lang}` }])
    )
  ),
};

// Wikimedia-internal or out-of-scope item types (scholarly articles come from OpenAlex instead).
const SKIP_TYPES = new Set(["Q4167836", "Q4167410", "Q11266439", "Q13406463", "Q17633526", "Q13442814", "Q15184295", "Q19842659"]);
const TYPE_MAP = {
  Q5: ["person", "person"],
  Q7366: ["music", "audio"], Q134556: ["music", "audio"], Q482994: ["music", "audio"], Q105543609: ["music", "audio"],
  Q11424: ["art", "video"], Q5398426: ["art", "video"],
  Q3305213: ["art", "image"], Q860861: ["art", "image"],
  Q7725634: ["art", "text"], Q571: ["art", "text"],
  Q131569: ["treaty", "text"], Q625298: ["treaty", "text"],
  Q43229: ["org", "org"], Q163740: ["org", "org"], Q79913: ["org", "org"],
};

const SPARQL = "https://query.wikidata.org/sparql";
const API = "https://www.wikidata.org/w/api.php";

async function sparqlIds(sparql) {
  const r = await getJSON(`${SPARQL}?format=json&query=${encodeURIComponent(sparql)}`);
  return r.results.bindings.map((b) => b.item.value.split("/").pop());
}

async function* searchIds(query) {
  for (let offset = 0; offset < 10000; ) {
    const r = await getJSON(`${API}?action=query&format=json&list=search&srnamespace=0&srlimit=500&srprop=&sroffset=${offset}&srsearch=${encodeURIComponent(query)}`);
    const ids = (r.query?.search ?? []).map((x) => x.title);
    if (ids.length) yield ids;
    if (!r.continue?.sroffset) return;
    offset = r.continue.sroffset;
    await sleep(300);
  }
}

const KIND = {
  P585: "point_in_time", P580: "start", P571: "founded", P569: "born", P577: "published",
  P1191: "first_performed", P1619: "opened", P2754: "produced", P575: "discovered_or_invented",
  P6949: "announced", P1319: "earliest_date",
};
// Years outside these bounds are data errors (typos such as 22023), geological /
// astronomical dates, or plans that have not happened yet (a trace cannot be in the
// future); the item is kept and its date left empty until the date has come.
export const YEAR_MIN = -50000;
export const YEAR_MAX = () => new Date().getUTCFullYear();
const claim = (ent, p) => ent.claims?.[p]?.[0]?.mainsnak?.datavalue?.value;
export function when(ent) {
  for (const p of Object.keys(KIND)) {
    const v = claim(ent, p);
    if (v?.time) {
      const m = v.time.match(/^([+-]\d+)-(\d\d)-(\d\d)/);
      // Wikidata BCE has no year 0 ("-0480" = 480 BCE) → astronomical numbering (-479).
      let y = parseInt(m[1], 10);
      if (y < 0) y += 1;
      if (y < YEAR_MIN || y > YEAR_MAX()) return { year: null, iso: null, approx: false, kind: null };
      const iso = v.precision >= 11 ? `${y}-${m[2]}-${m[3]}` : v.precision === 10 ? `${y}-${m[2]}` : v.precision === 9 ? `${y}` : null;
      return { year: y, iso, approx: v.precision < 9, kind: KIND[p] };
    }
  }
  return { year: null, iso: null, approx: false, kind: null };
}

export function toEntry(ent, fallbackCategory = null) {
  const types = (ent.claims?.P31 ?? []).map((c) => c.mainsnak?.datavalue?.value?.id).filter(Boolean);
  if (types.some((t) => SKIP_TYPES.has(t))) return null;
  const mapped = types.map((t) => TYPE_MAP[t]).find(Boolean);
  const coord = claim(ent, "P625");
  const category = mapped?.[0] ?? fallbackCategory ?? (coord ? "place" : null);
  const media = mapped?.[1] ?? (coord ? "place" : "text");
  const t = when(ent);
  const image = claim(ent, "P18");
  const texts = LANGS.flatMap((lang) => {
    const title = ent.labels?.[lang]?.value;
    return title ? [{ lang, title, summary: ent.descriptions?.[lang]?.value ?? null, is_original: false }] : [];
  });
  // Items with no label in any site language wait until that language is added.
  if (!texts.length) return null;
  return {
    source_key: `wikidata:${ent.id}`,
    wikidata_id: ent.id,
    media,
    category,
    year_start: t.year,
    date_iso: t.iso,
    date_kind: t.kind,
    approx: t.approx,
    lat: coord?.latitude ?? null,
    lon: coord?.longitude ?? null,
    raw: { image: image ?? null, types },
    texts,
    sources: [{ url: `https://www.wikidata.org/wiki/${ent.id}`, publisher: "Wikidata (CC0)", kind: "dataset", method: "crawler:wikidata" }],
  };
}

// People found only because their name contains a search word (Paz, Lyubov, 和平 …) are
// not collected (たか 2026-11-30). A human (P31 Q5) is kept when Wikidata ties them to
// peace or love: Nobel Peace Prize (P166 Q35637), main subject peace/love (P921), or a
// description in a site language that names peace or love (e.g. "peace activist").
const HUMAN_REASON = /peace|pacifis|nonviolen|non-violen|reconcil|\blove\b|平和|非暴力|和解|和平|평화|사랑|\bpaz\b|\bamor\b|\bpaix\b|\bamour\b|سلام|حب/i;
export function isHuman(ent) {
  return (ent.claims?.P31 ?? []).some((c) => c.mainsnak?.datavalue?.value?.id === "Q5");
}
export function humanHasReason(ent) {
  const ids = (p) => (ent.claims?.[p] ?? []).map((c) => c.mainsnak?.datavalue?.value?.id);
  if (ids("P166").includes("Q35637")) return true;
  if (ids("P921").some((q) => q === "Q454" || q === "Q316")) return true;
  return Object.values(ent.descriptions ?? {}).some((d) => HUMAN_REASON.test(d.value ?? ""));
}

async function ingest(run, ids, fallbackCategory, { nameSearch = false } = {}) {
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const r = await getJSON(`${API}?action=wbgetentities&format=json&props=labels|descriptions|claims&languages=${LANGS.join("|")}&ids=${batch.join("|")}`);
    const rows = [];
    for (const ent of Object.values(r.entities ?? {})) {
      if (ent.missing !== undefined) continue;
      run.fetched++;
      if (nameSearch && isHuman(ent) && !humanHasReason(ent)) continue;
      const e = toEntry(ent, fallbackCategory);
      if (e) rows.push(e);
    }
    await upsertMany(run, rows);
    await sleep(300);
  }
}

export async function crawlSparql(run, key, { limit } = {}) {
  const q = SPARQL_SOURCES[key];
  let ids = await sparqlIds(q.sparql);
  if (limit) ids = ids.slice(0, limit);
  await ingest(run, ids, q.category);
}

export async function crawlSearch(run, key, { limit } = {}) {
  const q = SEARCH_SOURCES[key];
  let n = 0;
  // Label searches match words inside names; subject (P921) searches do not.
  const nameSearch = !/haswbstatement/.test(q.query);
  for await (const ids of searchIds(q.query)) {
    await ingest(run, ids, null, { nameSearch });
    n += ids.length;
    if (limit && n >= limit) break;
  }
}
