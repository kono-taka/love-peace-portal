// Read-only report: visible entries that look like the same trace more than once.
//   * same (date_iso or year, title) in ja or en
//   * motto entries: holders with more than one motto row, and motto rows dated by the holder
// Prints one line per group with every source_key. Writes nothing.
import { db } from "../lib.mjs";
import { findDuplicates } from "./duplicates.mjs";

async function all() {
  const rows = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries")
      .select("id, source_key, wikidata_id, category, year_start, date_iso, date_kind, raw->>kind, raw->>holder, raw->>motto, raw->>motto_lang, entry_texts(lang,title)")
      .neq("status", "hidden").in("entry_texts.lang", ["ja", "en"])
      .gt("id", after).order("id").limit(1000);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  return rows;
}

export async function crawl() {
  const rows = await all();
  const title = (r, l) => r.entry_texts.find((x) => x.lang === l)?.title ?? null;
  const brief = (r) => [r.source_key, r.category, r.date_iso ?? r.year_start, r.date_kind, title(r, "ja"), title(r, "en"), r.motto ? `${r.motto_lang}:${r.motto}` : null];
  console.log("REPORT\ttotal\t" + rows.length);

  // 1) same date + same title
  const g = new Map();
  for (const r of rows) {
    const d = r.date_iso ?? (r.year_start != null ? String(r.year_start) : null);
    const t = (title(r, "en") || title(r, "ja") || "").trim().toLowerCase();
    if (!d || !t) continue;
    const k = d + "|" + t;
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  }
  const dup = [...g.values()].filter((v) => v.length > 1);
  const kinds = {};
  for (const v of dup) {
    const kind = v.map((r) => r.source_key.split(":")[0]).sort().join("+");
    kinds[kind] = (kinds[kind] ?? 0) + v.length - 1;
  }
  console.log("REPORT\tsame-date-title\tgroups=" + dup.length, "extra=" + dup.reduce((s, v) => s + v.length - 1, 0), JSON.stringify(kinds));
  for (const v of dup) console.log("DUP\t" + JSON.stringify(v.map(brief)));

  // 2) mottos
  const mottos = rows.filter((r) => r.source_key.startsWith("wikidata-motto:"));
  const byHolder = new Map();
  for (const r of mottos) {
    const h = r.source_key.split(":")[1];
    if (!byHolder.has(h)) byHolder.set(h, []);
    byHolder.get(h).push(r);
  }
  const multi = [...byHolder.values()].filter((v) => v.length > 1);
  const holderRows = new Set(rows.filter((r) => r.wikidata_id).map((r) => r.wikidata_id));
  console.log("REPORT\tmottos\trows=" + mottos.length, "holders=" + byHolder.size, "holders-with-several=" + multi.length,
    "extra=" + multi.reduce((s, v) => s + v.length - 1, 0), "dated=" + mottos.filter((r) => r.year_start != null).length,
    "holder-also-an-entry=" + [...byHolder.keys()].filter((h) => holderRows.has(h)).length);
  for (const v of multi) console.log("MOTTO\t" + JSON.stringify(v.map(brief)));

  // 3) what maintenance:duplicates would hide
  const hide = await findDuplicates();
  console.log("REPORT\twould-hide\t" + hide.length);
  for (const h of hide) console.log("HIDE\t" + JSON.stringify([h.row.source_key, h.of, h.row.year_start, h.row.entry_texts.map((t) => t.lang + ":" + t.title.slice(0, 80))]));
}
