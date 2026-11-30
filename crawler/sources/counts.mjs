// "Humanity's numbers": counts taken from outside sources, stored daily in
// metrics_daily (metric, subject, day, value) so the site can show each figure
// with the date it was taken. Counting does not store the underlying records,
// so even very large sources (e.g. all peace papers) cost almost no space.
import { db, getJSON, UA } from "../lib.mjs";

// Figures read from public web pages. Each entry: where to read, and a pattern whose
// first group is the number. Pages change; a miss is logged and skipped, never guessed.
export const PAGE_FIGURES = [
  { metric: "pax:agreements", url: "https://www.peaceagreements.org/about", re: /([\d,]+)\s+agreements\s+in\s+over/i },
  { metric: "un_peacekeeping:missions_served", url: "https://peacekeeping.un.org/", re: /served in\s+([\d,]+)\s+missions/i },
  { metric: "mayors_for_peace:member_cities", url: "https://www.mayorsforpeace.org/en/", re: /([\d,]{4,})\s*(?:member\s+)?cities/i },
];

async function pageFigure(f) {
  const res = await fetch(f.url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${f.url}`);
  const text = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const m = text.match(f.re);
  if (!m) throw new Error(`pattern not found on ${f.url}`);
  return Number(m[1].replace(/,/g, ""));
}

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
  for (const f of PAGE_FIGURES) {
    try {
      rows.push({ metric: f.metric, subject: "*", day: TODAY, value: await pageFigure(f) });
    } catch (e) {
      console.warn(`skip ${f.metric}: ${e.message}`);
    }
  }
  run.fetched = rows.length;
  const { error } = await db.from("metrics_daily").upsert(rows, { onConflict: "metric,subject,day" });
  if (error) throw error;
  run.inserted = rows.length;
}
