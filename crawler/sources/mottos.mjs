// Mottos, missions and purposes that name peace or love.
// Source 1 (here): Wikidata "motto text" (P1451) on organisations, universities,
// cities, states … filtered for peace/love words in many languages.
// One entry per (holder, motto). The motto is kept verbatim in its own language;
// the entry title is the holder's name in each site language.
import crypto from "node:crypto";
import { getJSON, sleep, upsertMany } from "../lib.mjs";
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
  const ids = [...new Set(pairs.map((p) => p.id))];
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|descriptions|claims&languages=${LANGS.join("|")}&ids=${batch.join("|")}`);
    const rows = [];
    for (const p of pairs.filter((x) => batch.includes(x.id))) {
      const ent = j.entities?.[p.id];
      if (!ent || ent.missing !== undefined) continue;
      run.fetched++;
      const base = toEntry(ent, "org");
      if (!base) continue;
      const hash = crypto.createHash("sha1").update(p.motto).digest("hex").slice(0, 12);
      rows.push({
        ...base,
        source_key: `wikidata-motto:${p.id}:${hash}`,
        wikidata_id: null, // the holder keeps its own wikidata:Q… entry; this one is the motto
        category: "words",
        media: "text",
        raw: { kind: "motto", motto: p.motto, motto_lang: p.lang, holder: p.id, holder_types: base.raw.types },
        texts: base.texts.map((t) => ({ ...t, summary: p.motto })),
        sources: [{ url: `https://www.wikidata.org/wiki/${p.id}#P1451`, title: "motto text (P1451)", publisher: "Wikidata (CC0)", kind: "dataset", method: "crawler:wikidata-motto" }],
      });
    }
    await upsertMany(run, rows);
    await sleep(300);
  }
}
