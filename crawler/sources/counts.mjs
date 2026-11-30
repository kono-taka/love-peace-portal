// "Humanity's numbers": counts taken from outside sources, stored daily in
// metrics_daily (metric, subject, day, value) so the site can show each figure
// with the date it was taken. Counting does not store the underlying records,
// so even very large sources (e.g. all peace papers) cost almost no space.
import { db, getJSON } from "../lib.mjs";

const TODAY = new Date().toISOString().slice(0, 10);
const OA_FILTER = "title.search:peace|peacebuilding|peacekeeping|peacemaking|nonviolence|nonviolent|pacifism|pacifist";

async function sparqlCount(q) {
  const r = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`);
  return Number(r.results.bindings[0].n.value);
}

export async function crawl(run) {
  const rows = [];
  // OpenAlex: total peace-titled works, and works per publication year.
  const total = await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(OA_FILTER)}&per-page=1&select=id`);
  rows.push({ metric: "openalex:peace_works", subject: "*", day: TODAY, value: total.meta.count });
  const byYear = await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(OA_FILTER)}&group_by=publication_year`);
  for (const g of byYear.group_by ?? []) {
    if (/^-?\d+$/.test(String(g.key))) rows.push({ metric: "openalex:peace_works_by_year", subject: String(g.key), day: TODAY, value: g.count });
  }
  // Wikidata: Nobel Peace Prize laureates; items whose main subject is peace / love.
  rows.push({ metric: "wikidata:nobel_peace_laureates", subject: "*", day: TODAY, value: await sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P166 wd:Q35637 }") });
  rows.push({ metric: "wikidata:subject_peace", subject: "*", day: TODAY, value: await sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P921 wd:Q454 }") });
  rows.push({ metric: "wikidata:subject_love", subject: "*", day: TODAY, value: await sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P921 wd:Q316 }") });
  run.fetched = rows.length;
  const { error } = await db.from("metrics_daily").upsert(rows, { onConflict: "metric,subject,day" });
  if (error) throw error;
  run.inserted = rows.length;
}
