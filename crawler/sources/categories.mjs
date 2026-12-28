// Gives a category to entries that have none, from their Wikidata item types (P31)
// and the same TYPE_MAP used at collection time. Only fills empty categories;
// never changes one that is already set. Writes no new rows.
import { db, scope } from "../lib.mjs";
import { categoryOf } from "./wikidata.mjs";

export async function crawl(run) {
  const byCat = new Map();
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await scope(run, db.from("entries").select("id, raw->types").is("category", null))
      .gt("id", after).order("id").limit(1000);
    if (error) throw error;
    for (const r of data) {
      run.fetched++;
      const c = categoryOf(r.types ?? []);
      if (c) byCat.set(c, [...(byCat.get(c) ?? []), r.id]);
    }
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  for (const [category, ids] of byCat) {
    for (let i = 0; i < ids.length; i += 200) {
      const { error } = await db.from("entries").update({ category }).in("id", ids.slice(i, i + 200)).is("category", null);
      if (error) throw error;
    }
    run.updated += ids.length;
    console.log(`categories: ${category} +${ids.length}`);
  }
}
