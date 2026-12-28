// Wikidata crawler. Two kinds of source:
//   * SPARQL sources: a query returning item ids (exact sets, e.g. laureates).
//   * Search sources: Wikidata full-text search (CirrusSearch), e.g. every item
//     whose label contains "peace"/"平和"/… in a language, or every item whose
//     main subject is peace or love. Search pages stop at 10,000 per query, so
//     sources are split by language/term.
// Details (labels in every language, dates, coordinates, image) come from
// wbgetentities, so adding a site language needs no query change.
// Add sources freely: collection is meant to keep growing.
import { getJSON, notStored, sleep, upsertMany } from "../lib.mjs";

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
  // たか 2026-12-01: love includes romance; numbers first, rows where the free tier allows.
  "wikidata:romance-films": {
    description: "Films whose genre (P136) is romance film",
    category: "art",
    sparql: `SELECT DISTINCT ?item WHERE { ?item wdt:P136 wd:Q1054574 . }`,
  },
  "wikidata:nobel-peace-nominees": {
    description: "People and organisations nominated for the Nobel Peace Prize (P1411)",
    category: "person",
    sparql: `SELECT DISTINCT ?item WHERE { ?item wdt:P1411 wd:Q35637 . }`,
  },
};

export const LABEL_TERMS = {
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
  // Added 2026-12-03 (report:more): items still need a label in a site language to be kept.
  it: ["pace", "amore"], nl: ["vrede", "liefde"], pl: ["pokój", "miłość"], tr: ["barış", "aşk", "sevgi"],
  // Swedish "fred" (peace) is left out: it matches the name Fred.
  sv: ["kärlek"], he: ["שלום", "אהבה"], fa: ["صلح", "عشق"], id: ["damai", "cinta"],
  uk: ["мир", "любов"], el: ["ειρήνη", "αγάπη"], la: ["pax"], eo: ["paco"], bn: ["শান্তি"], ur: ["امن"],
  sw: ["amani"], th: ["สันติภาพ", "ความรัก"], vi: ["hòa bình"],
};

// Search words for "peace"/"love" in many languages, for type-restricted searches.
const PEACE_Q = "(peace OR pacifism OR nonviolence OR reconciliation OR friendship OR 平和 OR 和平 OR 평화 OR paz OR paix OR Frieden OR pace OR мир OR سلام)";
const LOVE_Q = "(love OR 愛 OR 爱 OR 사랑 OR amor OR amour OR Liebe OR amore OR любовь OR حب)";
// Added 2026-12-01 to fill thin categories (report:genres). `category` is used when the
// item's type is not in TYPE_MAP.
const TYPED_SEARCHES = {
  "days:international": ["day", 'inlabel:"international day"@en (peace OR nonviolence OR friendship OR tolerance OR coexistence OR solidarity OR conscience OR love OR harmony OR reconciliation OR "living together" OR dialogue)'],
  "days:holidays": ["day", `haswbstatement:P31=Q1197685 (${PEACE_Q} OR ${LOVE_Q})`],
  "days:festivals": ["day", `haswbstatement:P31=Q132241 (${PEACE_Q} OR ${LOVE_Q})`],
  "places:monuments": ["place", `haswbstatement:P31=Q4989906 ${PEACE_Q}`],
  "places:memorials": ["place", `haswbstatement:P31=Q5003624 ${PEACE_Q}`],
  "places:museums": ["place", `haswbstatement:P31=Q33506 ${PEACE_Q}`],
  "places:parks": ["place", `haswbstatement:P31=Q22698 ${PEACE_Q}`],
  "places:sculptures": ["place", `haswbstatement:P31=Q860861 ${PEACE_Q}`],
  "places:bridges": ["place", `haswbstatement:P31=Q12280 ${PEACE_Q}`],
  "places:streets": ["place", `haswbstatement:P31=Q79007 ${PEACE_Q}`],
  "awards:peace": ["org", `haswbstatement:P31=Q618779 ${PEACE_Q}`],
  "symbols": ["symbol", `haswbstatement:P31=Q80071 (${PEACE_Q} OR ${LOVE_Q})`],
  "schools:peace": ["edu", `(haswbstatement:P31=Q3918 OR haswbstatement:P31=Q3914) ${PEACE_Q}`],
  "events:peace": ["history", `haswbstatement:P31=Q1656682 ${PEACE_Q}`],
  "games": ["art", `haswbstatement:P31=Q7889 (${PEACE_Q} OR ${LOVE_Q})`],
  "photographs": ["art", `haswbstatement:P31=Q125191 (${PEACE_Q} OR ${LOVE_Q})`],
  "songs:love": ["music", `haswbstatement:P31=Q7366 ${LOVE_Q}`],
  // Added 2026-12-03 (report:more): places, organisations and events.
  "places:named-after": ["place", "haswbstatement:P138=Q454 OR haswbstatement:P138=Q316"],
  "places:churches": ["place", `haswbstatement:P31=Q16970 ${PEACE_Q}`],
  "places:cemeteries": ["place", `haswbstatement:P31=Q39614 ${PEACE_Q}`],
  "places:buildings": ["place", `(haswbstatement:P31=Q41176 OR haswbstatement:P31=Q811979 OR haswbstatement:P31=Q12518) ${PEACE_Q}`],
  "orgs:field-peace": ["org", "haswbstatement:P101=Q454 OR haswbstatement:P101=Q708312 OR haswbstatement:P101=Q58848 OR haswbstatement:P101=Q76611 OR haswbstatement:P101=Q826745"],
  "orgs:peace-movement": ["org", "haswbstatement:P31=Q708312"],
  "orgs:nonprofits": ["org", `(haswbstatement:P31=Q163740 OR haswbstatement:P31=Q79913 OR haswbstatement:P31=Q43229 OR haswbstatement:P31=Q484652) ${PEACE_Q}`],
  "orgs:parties": ["org", `haswbstatement:P31=Q7278 ${PEACE_Q}`],
  "orgs:institutes": ["org", `(haswbstatement:P31=Q31855 OR haswbstatement:P31=Q157031 OR haswbstatement:P31=Q15911314 OR haswbstatement:P31=Q1530022 OR haswbstatement:P31=Q48204) ${PEACE_Q}`],
  "orgs:mayors-for-peace": ["org", "haswbstatement:P463=Q747279"],
  "events:concerts": ["music", `haswbstatement:P31=Q182832 (${PEACE_Q} OR ${LOVE_Q})`],
  "events:music-festivals": ["day", `haswbstatement:P31=Q868557 (${PEACE_Q} OR ${LOVE_Q})`],
  "events:conferences": ["research", `haswbstatement:P31=Q2020153 (${PEACE_Q} OR ${LOVE_Q})`],
  "events:protests": ["history", `(haswbstatement:P31=Q273120 OR haswbstatement:P31=Q175331 OR haswbstatement:P31=Q6857262) (${PEACE_Q} OR ${LOVE_Q})`],
  "events:peace-making": ["history", "haswbstatement:P31=Q7157512 OR haswbstatement:P31=Q1456892 OR haswbstatement:P31=Q208383 OR haswbstatement:P31=Q107706"],
  "events:summits": ["history", `haswbstatement:P31=Q1072326 ${PEACE_Q}`],
  "events:exhibitions": ["art", `haswbstatement:P31=Q464980 (${PEACE_Q} OR ${LOVE_Q})`],
};

export const SEARCH_SOURCES = {
  ...Object.fromEntries(Object.entries(TYPED_SEARCHES).map(([k, [category, query]]) =>
    [`wikidata:${k}`, { description: `Items found by type and peace/love words (${k})`, query, category }])),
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
  // Added 2026-12-01: types that left 45% of entries with no category (report:genres).
  // art: screen, stage, print, games, books
  Q21191270: ["art", "video"], Q506240: ["art", "video"], Q15416: ["art", "video"], Q3464665: ["art", "video"],
  Q24862: ["art", "video"], Q102364578: ["art", "video"], Q63952888: ["art", "video"], Q1107: ["art", "video"],
  Q21198342: ["art", "text"], Q8274: ["art", "text"], Q1004: ["art", "text"], Q7889: ["art", "text"],
  Q43099500: ["art", "event"], Q58483083: ["art", "event"], Q25379: ["art", "text"], Q1344: ["art", "event"],
  Q11060274: ["art", "image"], Q125191: ["art", "image"], Q838948: ["art", "image"], Q18593264: ["art", "image"],
  Q47461344: ["art", "text"], Q3331189: ["art", "text"], Q15632617: ["art", "text"], Q17537576: ["art", "text"],
  // music: tracks, lyrics, singles, EPs, groups
  Q55850593: ["music", "audio"], Q602446: ["music", "text"], Q6128115: ["music", "audio"], Q169930: ["music", "audio"],
  Q215380: ["music", "org"], Q2188189: ["music", "audio"], Q207628: ["music", "audio"],
  // education: schools of every level
  Q3914: ["edu", "place"], Q126807: ["edu", "place"], Q19855165: ["edu", "place"], Q136386339: ["edu", "place"],
  Q9842: ["edu", "place"], Q159334: ["edu", "place"], Q3918: ["edu", "place"], Q2385804: ["edu", "place"],
  Q875538: ["edu", "place"], Q1244442: ["edu", "place"],
  // research: theses and scholarly reviews
  Q187685: ["research", "text"], Q1266946: ["research", "text"], Q7318358: ["research", "text"],
  // organisations
  Q4830453: ["org", "org"], Q7278: ["org", "org"], Q6138528: ["org", "org"], Q16334295: ["org", "org"],
  // days, festivals, ceremonies
  Q1197685: ["day", "event"], Q132241: ["day", "event"], Q1445650: ["day", "event"], Q2558684: ["day", "event"],
  Q15275719: ["day", "event"],
  // sport
  Q16510064: ["sport", "event"], Q476028: ["sport", "org"], Q847017: ["sport", "org"], Q13406554: ["sport", "event"],
  // symbols, law, history, news
  Q80071: ["symbol", "image"], Q820655: ["law", "text"], Q7748: ["law", "text"],
  Q1656682: ["history", "event"], Q1190554: ["history", "event"], Q5707594: ["observe", "text"],
  // 2026-12-03: events, more organisations and places (report:more)
  Q182832: ["music", "event"], Q868557: ["day", "event"], Q2020153: ["research", "event"],
  Q273120: ["history", "event"], Q175331: ["history", "event"], Q6857262: ["history", "event"],
  Q7157512: ["history", "event"], Q1456892: ["history", "event"], Q208383: ["history", "event"], Q107706: ["treaty", "text"],
  Q1072326: ["history", "event"], Q464980: ["art", "event"], Q708312: ["org", "org"],
  Q484652: ["org", "org"], Q31855: ["org", "org"], Q157031: ["org", "org"],
  Q15911314: ["org", "org"], Q1530022: ["org", "org"], Q48204: ["org", "org"],
  Q16970: ["place", "place"], Q39614: ["place", "place"], Q41176: ["place", "place"], Q12518: ["place", "place"],
};
// Category of a set of Wikidata types (P31), or null.
export const categoryOf = (types) => types.map((t) => TYPE_MAP[t]).find(Boolean)?.[0] ?? null;

export const SPARQL = "https://query.wikidata.org/sparql";
const API = "https://www.wikidata.org/w/api.php";

export async function sparqlIds(sparql) {
  const r = await getJSON(`${SPARQL}?format=json&query=${encodeURIComponent(sparql)}`);
  return r.results.bindings.map((b) => b.item.value.split("/").pop());
}

export async function* searchIds(query) {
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

export async function ingest(run, ids, fallbackCategory, { nameSearch = false, extraRaw = null, dry = false } = {}) {
  // Off refresh nights, items already stored are not asked for again.
  if (!run.refresh && !dry) {
    const fresh = await notStored(ids.map((q) => `wikidata:${q}`));
    ids = ids.filter((q) => fresh.has(`wikidata:${q}`));
  }
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const r = await getJSON(`${API}?action=wbgetentities&format=json&props=labels|descriptions|claims&languages=${LANGS.join("|")}&ids=${batch.join("|")}`);
    const rows = [];
    for (const ent of Object.values(r.entities ?? {})) {
      if (ent.missing !== undefined) continue;
      run.fetched++;
      if (nameSearch && isHuman(ent) && !humanHasReason(ent)) continue;
      const e = toEntry(ent, fallbackCategory);
      if (e) rows.push(extraRaw ? { ...e, raw: { ...e.raw, ...extraRaw } } : e);
    }
    // Dry runs (report:explore) count what would be added and its size, and write nothing.
    if (dry) { run.inserted += rows.length; run.bytes = (run.bytes ?? 0) + JSON.stringify(rows).length; }
    else await upsertMany(run, rows);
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
    await ingest(run, ids, q.category ?? null, { nameSearch });
    n += ids.length;
    if (limit && n >= limit) break;
  }
}
