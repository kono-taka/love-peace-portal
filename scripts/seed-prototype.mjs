// One-off: load the 92 hand-made prototype rows (seed/prototype-data.js) into Supabase.
// Safe to re-run: rows are keyed seed:0001 … and upserted.
import fs from "node:fs";
import vm from "node:vm";
import { startRun, finishRun, upsertEntry } from "../crawler/lib.mjs";

const read = (f) => fs.readFileSync(new URL(`../seed/${f}`, import.meta.url), "utf8");
const ctx = {};
vm.runInNewContext(read("prototype-data.js") + "\n" + read("prototype-dates.js") + "\n;globalThis.__RAW = RAW; globalThis.__DATES = DATES;", ctx);
const RAW = ctx.__RAW;
const DATES = ctx.__DATES; // 0-based row index -> "YYYY-MM-DD"

const run = await startRun("seed:prototype", "full", "Hand-made rows from the prototype (all unverified)");
try {
  for (const [i, r] of RAW.entries()) {
    const [cat, year, approx, lat, lon, , media, , nameJa, nameEn, sumJa, sumEn, url] = r;
    run.fetched++;
    await upsertEntry(run, {
      source_key: `seed:${String(i + 1).padStart(4, "0")}`,
      media: media === "text" || !media ? "text" : media,
      category: cat,
      year_start: year,
      date_iso: DATES[i] ?? String(year),
      approx: !!approx,
      lat, lon,
      texts: [
        { lang: "ja", title: nameJa, summary: sumJa, translated_by: "human" },
        { lang: "en", title: nameEn, summary: sumEn, translated_by: "human" },
      ],
      sources: url ? [{ url, kind: "reference", method: "manual" }] : [],
    });
  }
  await finishRun(run, null);
  console.log(`seeded ${run.fetched} (inserted ${run.inserted}, updated ${run.updated})`);
} catch (e) {
  await finishRun(run, e);
  throw e;
}
