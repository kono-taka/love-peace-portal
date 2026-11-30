// Wikidata crawler. Each query in QUERIES is one crawl source. A query returns
// item ids; details (labels in every language, dates, coordinates, image) are
// fetched with wbgetentities, so adding a language needs no query change.
//
// Add more queries here as the collection grows — this list is meant to keep growing.
import { getJSON, sleep, upsertEntry } from "../lib.mjs";

export const QUERIES = {
  "wikidata:nobel-peace-laureates": {
    description: "Nobel Peace Prize laureates (people and organisations)",
    category: "person",
    sparql: `SELECT DISTINCT ?item WHERE { ?item wdt:P166 wd:Q35637 . }`,
  },
  "wikidata:peace-treaties": {
    description: "Items that are an instance of peace treaty (or a subclass)",
    category: "treaty",
    sparql: `SELECT DISTINCT ?item WHERE { ?item wdt:P31/wdt:P279* wd:Q625298 . }`,
  },
};

export const LANGS = ["ja", "en", "zh", "ko", "es", "fr", "pt", "ar"];

const SPARQL = "https://query.wikidata.org/sparql";
const API = "https://www.wikidata.org/w/api.php";

async function ids(sparql) {
  const r = await getJSON(`${SPARQL}?format=json&query=${encodeURIComponent(sparql)}`);
  return r.results.bindings.map((b) => b.item.value.split("/").pop());
}

const KIND = { P585: "point_in_time", P580: "start", P571: "founded", P569: "born", P577: "published" };
const claim = (ent, p) => ent.claims?.[p]?.[0]?.mainsnak?.datavalue?.value;
function year(ent) {
  for (const p of ["P585", "P580", "P571", "P569", "P577"]) {
    const v = claim(ent, p);
    if (v?.time) {
      const m = v.time.match(/^([+-]\d+)-(\d\d)-(\d\d)/);
      // Wikidata stores BCE as proleptic Gregorian with no year 0 ("-0480" = 480 BCE);
      // convert to astronomical numbering (480 BCE = -479) to match date_iso.
      let y = parseInt(m[1], 10);
      if (y < 0) y += 1;
      const iso = v.precision >= 11 ? `${y}-${m[2]}-${m[3]}` : v.precision === 10 ? `${y}-${m[2]}` : v.precision === 9 ? `${y}` : null;
      return { year: y, iso, approx: v.precision < 9, kind: KIND[p] };
    }
  }
  return { year: null, iso: null, approx: false, kind: null };
}

function toEntry(ent, category) {
  const isHuman = ent.claims?.P31?.some((c) => c.mainsnak?.datavalue?.value?.id === "Q5");
  const t = year(ent);
  const coord = claim(ent, "P625");
  const image = claim(ent, "P18");
  const texts = LANGS.flatMap((lang) => {
    const title = ent.labels?.[lang]?.value;
    if (!title) return [];
    return [{ lang, title, summary: ent.descriptions?.[lang]?.value ?? null, is_original: false }];
  });
  return {
    source_key: `wikidata:${ent.id}`,
    wikidata_id: ent.id,
    media: category === "person" ? (isHuman ? "person" : "org") : "text",
    category,
    year_start: t.year,
    date_iso: t.iso,
    date_kind: t.kind,
    approx: t.approx,
    lat: coord?.latitude ?? null,
    lon: coord?.longitude ?? null,
    raw: { image: image ?? null },
    texts,
    sources: [{ url: `https://www.wikidata.org/wiki/${ent.id}`, publisher: "Wikidata", kind: "dataset", method: "crawler:wikidata" }],
  };
}

export async function crawl(run, key, { limit } = {}) {
  const q = QUERIES[key];
  let list = await ids(q.sparql);
  if (limit) list = list.slice(0, limit);
  for (let i = 0; i < list.length; i += 50) {
    const batch = list.slice(i, i + 50);
    const r = await getJSON(`${API}?action=wbgetentities&format=json&props=labels|descriptions|claims&languages=${LANGS.join("|")}&ids=${batch.join("|")}`);
    for (const ent of Object.values(r.entities)) {
      if (ent.missing !== undefined) continue;
      run.fetched++;
      await upsertEntry(run, toEntry(ent, q.category));
    }
    await sleep(500); // be polite
  }
}
