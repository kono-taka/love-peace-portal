// A person's name in their own language and script (Wikidata P1559 "name in native
// language"), stored as raw.native = {text, lang}, for the credits roll of names.
// Persons without P1559 keep their site-language label.
import { db, getJSON, sleep, rawOf, scope } from "../lib.mjs";

export async function crawl(run, _key, { mode } = {}) {
  // Reads only the columns it tests and fetches raw for the hits only (see pageimages.mjs).
  let todo = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await scope(run, db.from("entries").select("id, source_key, media, wikidata_id, nc:raw->>native_checked"))
      .eq("category", "person").not("wikidata_id", "is", null).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    todo.push(...data.filter((r) => mode === "full" || r.nc == null));
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const rawById = await rawOf(todo.map((r) => r.id));
  todo = todo.map(({ nc, ...r }) => ({ ...r, raw: rawById.get(r.id) ?? {} }));
  const today = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${batch.map((r) => r.wikidata_id).join("|")}`);
    const rows = batch.map((r) => {
      run.fetched++;
      const v = j.entities?.[r.wikidata_id]?.claims?.P1559?.find((c) => c.rank !== "deprecated")?.mainsnak?.datavalue?.value;
      const raw = { ...(r.raw ?? {}), native_checked: today };
      if (v?.text) { raw.native = { text: v.text, lang: v.language }; run.updated++; }
      return { id: r.id, source_key: r.source_key, media: r.media, raw };
    });
    const { error } = await db.from("entries").upsert(rows, { onConflict: "id" });
    if (error) throw error;
    await sleep(200);
  }
}
