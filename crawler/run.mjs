// Entry point: node crawler/run.mjs [--mode full|incremental] [--only key] [--limit n]
// Runs every registered source in order, logging each run to crawl_runs.
import { startRun, finishRun } from "./lib.mjs";
import * as wikidata from "./sources/wikidata.mjs";
import * as commons from "./sources/commons.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), [])
);
const mode = args.mode === "full" ? "full" : "incremental";
const limit = args.limit ? Number(args.limit) : undefined;

const SOURCES = [
  ...Object.entries(wikidata.QUERIES).map(([key, q]) => ({ key, description: q.description, run: wikidata.crawl })),
  { key: "commons:image-rights", description: "Licence and credit for images named on Wikidata items", run: commons.crawl },
];

let failed = 0;
for (const s of SOURCES) {
  if (args.only && s.key !== args.only) continue;
  const run = await startRun(s.key, mode, s.description);
  try {
    await s.run(run, s.key, { limit, mode });
    await finishRun(run, null);
    console.log(`ok   ${s.key}  fetched=${run.fetched} inserted=${run.inserted} updated=${run.updated}`);
  } catch (e) {
    failed++;
    await finishRun(run, e);
    console.error(`fail ${s.key}`, e);
  }
}
process.exit(failed ? 1 : 0);
