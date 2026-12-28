// Entry point: node crawler/run.mjs [--mode full|incremental] [--only key|prefix] [--limit n] [--refresh 1]
// Every night adds what is new. Once a week (the run that starts on Saturday UTC, Sunday 02:37 JST),
// with --mode full, or with --refresh 1, entries already stored are collected again too and the upkeep
// steps go through the whole database.
// Runs every enabled source in order, logging each run to crawl_runs.
// --only matches keys exactly or as prefixes, comma-separated (e.g. --only wikidata:label,counts).
import { startRun, finishRun } from "./lib.mjs";
import * as wikidata from "./sources/wikidata.mjs";
import * as wikiquote from "./sources/wikiquote.mjs";
import * as mottos from "./sources/mottos.mjs";
import * as counts from "./sources/counts.mjs";
import * as openalex from "./sources/openalex.mjs";
import * as commons from "./sources/commons.mjs";
import * as pageimages from "./sources/pageimages.mjs";
import * as ogimage from "./sources/ogimage.mjs";
import * as ogrefs from "./sources/ogrefs.mjs";
import * as relations from "./sources/relations.mjs";
import * as news from "./sources/news.mjs";
import * as newsGdelt from "./sources/news-gdelt.mjs";
import * as dates from "./sources/dates.mjs";
import * as nativenames from "./sources/nativenames.mjs";
import * as namematches from "./sources/namematches.mjs";
import * as duplicates from "./sources/duplicates.mjs";
import * as translate from "./sources/translate.mjs";
import * as reportPeople from "./sources/report-people.mjs";
import * as reportOg from "./sources/report-og.mjs";
import * as surveys from "./sources/surveys.mjs";
import * as reportMore from "./sources/report-more.mjs";
import * as categories from "./sources/categories.mjs";
import * as reportDemo from "./sources/report-demo.mjs";
import * as imagesHeritage from "./sources/images-heritage.mjs";
import * as reportAsia from "./sources/report-asia.mjs";
import * as reportCatdump from "./sources/report-catdump.mjs";
import * as reportDays from "./sources/report-days.mjs";
import * as reportProbe from "./sources/report-probe.mjs";
import * as reportCats from "./sources/report-cats.mjs";
import * as reportGenres from "./sources/report-genres.mjs";
import * as reportDupes from "./sources/report-dupes.mjs";
import * as people from "./sources/people.mjs";
import * as peopleOpenalex from "./sources/people-openalex.mjs";
import * as explore from "./sources/explore.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), [])
);
const mode = args.mode === "full" ? "full" : "incremental";
const refresh = mode === "full" || args.refresh === "1" || new Date().getUTCDay() === 6;
const limit = args.limit ? Number(args.limit) : undefined;

const SOURCES = [
  ...Object.entries(wikidata.SPARQL_SOURCES).map(([key, q]) => ({ key, description: q.description, run: wikidata.crawlSparql })),
  ...Object.entries(wikidata.SEARCH_SOURCES).map(([key, q]) => ({ key, description: q.description, run: wikidata.crawlSearch })),
  { key: "wikiquote:themes", description: "Quotations on Wikiquote theme pages (peace, love, nonviolence …) with speaker and source", run: wikiquote.crawl },
  { key: "wikidata:mottos", description: "Mottos (P1451) of organisations, universities, cities … that name peace or love", run: mottos.crawl },
  { key: "surveys:datasets", description: "Survey and poll datasets that name peace or love (Harvard Dataverse, Zenodo, World Bank and UNHCR microdata): title, year and link", run: surveys.crawl },
  { key: "news:headlines", description: "News whose headline names peace or love (UN News, ReliefWeb): headline, date and link only", run: news.crawl },
  { key: "news:gdelt-day", description: "Every news article GDELT lists for the last 24 hours that mentions peace or love: headline, language and link, as one file a day in Storage", run: newsGdelt.crawl },
  // たか 2026-12-13: look somewhere new every night (concepts under peace/love, classes named by
  // peace/love words in every language). Before the maintenance steps, so new entries get
  // categories, dates and images the same night. Capped per night and in all (DB free tier).
  { key: "explore:frontier", description: "Each night, items not yet collected that Wikidata ties to concepts under peace or love, or to classes named by a peace/love word in any language (capped)", run: explore.crawl },
  // Off by default until the database plan is decided (hundreds of thousands of rows).
  { key: "openalex:peace", description: "Scholarly works with peace-related titles (OpenAlex)", run: openalex.crawl, enabled: process.env.OPENALEX_ENABLED === "1" },
  { key: "maintenance:name-matches", description: "Hide people collected only because their name contains a search word", run: namematches.crawl },
  { key: "maintenance:duplicates", description: "Hide the same trace collected twice (prototype rows matching Wikidata rows, the same quotation from several Wikiquote pages)", run: duplicates.crawl },
  { key: "maintenance:categories", description: "Give a category to entries that have none, from their Wikidata item types", run: categories.crawl },
  { key: "maintenance:dates", description: "Clear impossible years; read dates again for undated Wikidata entries", run: dates.crawl },
  { key: "images:heritage", description: "Images of freely reusable museum, library and archive objects found by peace/love (Europeana, Japan Search): a list in Storage, no rows", run: imagesHeritage.crawl },
  { key: "wikipedia:page-images", description: "Free lead image of the Wikipedia article, for items with no Wikidata image", run: pageimages.crawl },
  { key: "commons:image-rights", description: "Licence and credit for images named on Wikidata items", run: commons.crawl },
  // After the Commons check: only entries that still have no image at all.
  { key: "web:og-image", description: "Link-preview image (og:image) of the entry's official website, shown from the site itself with its source", run: ogimage.crawl },
  { key: "web:og-refs", description: "Link-preview images of pages cited by records' Wikipedia articles, official sites and today's news (list in Storage, images not copied; own workflow)", run: ogrefs.crawl, enabled: false },
  { key: "wikidata:relations", description: "Links between entries stated on Wikidata (influence, participation, award, creator, place …)", run: relations.crawl },
  { key: "deepl:quotes", description: "Machine translation of quotations within the DeepL Free quota", run: translate.crawl },
  { key: "wikidata:native-names", description: "Names of people in their own language and script (P1559)", run: nativenames.crawl },
  { key: "wikidata:people", description: "People (humans) named by records as author, composer, performer, director … (weekly)", run: people.crawl },
  { key: "report:people", description: "Read-only report of people named by records (run with --only)", run: reportPeople.crawl, enabled: false },
  { key: "report:catdump", description: "Read-only dump of one category (CAT env; run with --only)", run: reportCatdump.crawl, enabled: false },
  { key: "report:days", description: "Read-only probe of peace/love days in the calendar (run with --only)", run: reportDays.crawl, enabled: false },
  { key: "report:probe", description: "Read-only probe for new sections (run with --only)", run: reportProbe.crawl, enabled: false },
  { key: "report:cats", description: "Read-only report: per category counts, types and sample titles (run with --only)", run: reportCats.crawl, enabled: false },
  { key: "report:genres", description: "Read-only report: entries per category and the size of candidate new sources (run with --only)", run: reportGenres.crawl, enabled: false },
  { key: "report:dupes", description: "Read-only report: entries that look like the same trace more than once (run with --only)", run: reportDupes.crawl, enabled: false },
  { key: "report:demo", description: "Read-only sample of large candidate sources (run with --only)", run: reportDemo.crawl, enabled: false },
  { key: "report:asia", description: "Read-only probe of open-licence holdings in Asian cultural portals (run with --only)", run: reportAsia.crawl, enabled: false },
  { key: "report:surveys", description: "Read-only check of the survey datasets source (run with --only)", run: surveys.dryRun, enabled: false },
  { key: "report:more", description: "Read-only probe of further sources for symbols, places, organisations, surveys and events (run with --only)", run: reportMore.crawl, enabled: false },
  { key: "report:explore", description: "Read-only dry run of explore:frontier: what each probe would add and its size (run with --only)", run: explore.dryRun, enabled: false },
  { key: "report:og", description: "Read-only report of source pages and their og:image (run with --only)", run: reportOg.crawl, enabled: false },
  // Last, so the site's own totals include today's collection.
  { key: "counts:daily", description: "Daily counts: outside sources and this site's own totals", run: counts.crawl },
  // After the counts: the author scan spends the rest of the day's OpenAlex budget, and run before
  // the counts it left openalex:peace_works failing with 429 every night (2026-12-02..12-09).
  { key: "openalex:authors", description: "Authors of the counted peace-titled scholarly works, for the names roll: a list in Storage, no rows (weekly)", run: peopleOpenalex.crawl },
];

let failed = 0;
console.log(refresh ? "refresh night: stored entries are collected again" : "new entries only");
for (const s of SOURCES) {
  const only = args.only ? args.only.split(",").map((x) => x.trim()).filter(Boolean) : null;
  if (only ? !only.some((o) => s.key === o || s.key.startsWith(o)) : s.enabled === false) continue;
  // The run log is written to the database too; when the database is slow (2026-12-02 a
  // timeout here ended the whole crawl), wait and try again, then go on to the next source.
  let run = null;
  for (let t = 0; t < 3 && !run; t++) {
    try { run = await startRun(s.key, mode, s.description); }
    catch (e) { console.error(`run log for ${s.key} failed (try ${t + 1})`, e?.message ?? e); await new Promise((r) => setTimeout(r, 30000 * (t + 1))); }
  }
  if (!run) { failed++; console.error(`fail ${s.key}  (could not start its run log)`); continue; }
  run.refresh = refresh;
  try {
    const cursor = await s.run(run, s.key, { limit, mode });
    await finishRun(run, null, cursor).catch((e2) => console.error(`run log for ${s.key} not closed`, e2?.message ?? e2));
    console.log(`ok   ${s.key}  fetched=${run.fetched} inserted=${run.inserted} updated=${run.updated}`);
  } catch (e) {
    failed++;
    console.error(`fail ${s.key}`, e);
    await finishRun(run, e).catch((e2) => console.error(`run log for ${s.key} not closed`, e2?.message ?? e2));
  }
}
process.exit(failed ? 1 : 0);
