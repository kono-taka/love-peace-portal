// Date upkeep.
// 1. Any entry whose year is outside YEAR_MIN..YEAR_MAX (typos, geological dates, future) has
//    its date cleared; the entry stays.
// 2. Wikidata entries with no date are read again with the full list of date
//    properties in wikidata.mjs (first performance, opening, production …).
import { db, getJSON, sleep } from "../lib.mjs";
import { when, YEAR_MIN, YEAR_MAX } from "./wikidata.mjs";

const NO_DATE = { year_start: null, year_end: null, date_iso: null, date_kind: null, approx: false };

export async function crawl(run) {
  const { data: bad, error } = await db.from("entries").update(NO_DATE)
    .or(`year_start.lt.${YEAR_MIN},year_start.gt.${YEAR_MAX()}`).select("source_key, year_start");
  if (error) throw error;
  console.log(`dates: cleared ${bad.length} out-of-range years`);
  run.updated += bad.length;

  // An undated item was just read when it was collected; ask again weekly.
  if (!run.refresh) { console.log("dates: only on refresh nights"); return; }
  const todo = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error: e } = await db.from("entries").select("id, source_key, media, wikidata_id")
      .is("year_start", null).not("wikidata_id", "is", null).gt("id", after).order("id").limit(1000);
    if (e) throw e;
    todo.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  let found = 0;
  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${batch.map((r) => r.wikidata_id).join("|")}`);
    const rows = [];
    for (const r of batch) {
      run.fetched++;
      const ent = j.entities?.[r.wikidata_id];
      if (!ent?.claims) continue;
      const w = when(ent);
      if (w.year === null) continue;
      rows.push({ id: r.id, source_key: r.source_key, media: r.media, year_start: w.year, date_iso: w.iso, date_kind: w.kind, approx: w.approx });
    }
    if (rows.length) {
      const { error: ue } = await db.from("entries").upsert(rows, { onConflict: "id" });
      if (ue) throw ue;
      found += rows.length;
    }
    await sleep(200);
  }
  run.updated += found;
  console.log(`dates: ${todo.length} undated Wikidata entries read again, ${found} now dated`);
}
