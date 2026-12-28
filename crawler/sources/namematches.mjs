// Hides people who were collected only because their name contains a search word
// (たか 2026-11-30: 名前だけ一致の人物を外す). Same rule as at collection time
// (humanHasReason in wikidata.mjs). Hidden records stay in the database with
// status 'hidden' and raw.hidden_reason = 'name_match', so the decision is reversible.
import { db, getJSON, sleep, rawOf, scope } from "../lib.mjs";
import { LANGS, isHuman, humanHasReason } from "./wikidata.mjs";

export async function crawl(run) {
  const todo = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await scope(run, db.from("entries").select("id, source_key, media, wikidata_id, status")
      .like("source_key", "wikidata:Q%").neq("status", "hidden").filter("raw->types", "cs", '["Q5"]'))
      .gt("id", after).order("id").limit(1000);
    if (error) throw error;
    todo.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  let hidden = 0;
  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=descriptions|claims&languages=${LANGS.join("|")}&ids=${batch.map((r) => r.wikidata_id).join("|")}`);
    const rows = [];
    for (const r of batch) {
      run.fetched++;
      const ent = j.entities?.[r.wikidata_id];
      if (!ent?.claims || !isHuman(ent) || humanHasReason(ent)) continue;
      rows.push({ id: r.id, source_key: r.source_key, media: r.media, status: "hidden", raw: { hidden_reason: "name_match" } });
    }
    if (rows.length) {
      const raws = await rawOf(rows.map((x) => x.id));
      for (const x of rows) x.raw = { ...(raws.get(x.id) ?? {}), ...x.raw };
      const { error } = await db.from("entries").upsert(rows, { onConflict: "id" });
      if (error) throw error;
      hidden += rows.length;
    }
    await sleep(200);
  }
  run.updated = hidden;
  console.log(`name-matches: ${todo.length} people checked, ${hidden} hidden`);
}
