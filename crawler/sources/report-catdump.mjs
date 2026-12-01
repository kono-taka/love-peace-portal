// Read-only: prints every visible trace of one category (CAT env, default treaty) as
// JSON lines: year, titles in the site languages, wikidata id. Writes nothing.
import { db } from "../lib.mjs";
const LANGS = ["ja", "en", "zh", "ko", "es", "fr", "pt", "ar"];
export async function crawl() {
  const cat = process.env.CAT || "treaty";
  const rows = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, year_start, year_end, approx, wikidata_id, source_key").eq("category", cat).neq("status", "hidden").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const t = new Map();
  for (let i = 0; i < rows.length; i += 100) {
    const { data, error } = await db.from("entry_texts").select("entry_id, lang, title").in("entry_id", rows.slice(i, i + 100).map((r) => r.id)).in("lang", LANGS);
    if (error) throw error;
    for (const x of data) { if (!t.has(x.entry_id)) t.set(x.entry_id, {}); t.get(x.entry_id)[x.lang] = x.title; }
  }
  for (const r of rows) console.log("DUMP\t" + JSON.stringify({ y: r.year_start, y2: r.year_end, a: r.approx, q: r.wikidata_id ?? r.source_key, t: t.get(r.id) ?? {} }));
}
