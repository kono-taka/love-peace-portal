// Hides entries that are the same trace collected twice (2026-12-01, 「ジブチがだぶってる」).
//   * seed:     a hand-made prototype row whose title and year match a collected Wikidata row
//               (the Wikidata row stays: it is the one kept up to date, with relations).
//   * quotes:   the same quotation found on several Wikiquote pages or language editions
//               (same original text once case, spaces and punctuation are ignored); the first
//               one collected stays.
// Different Wikidata items that share a title and date (a song and its single, a book and its
// edition, two films of the same name) are separate items and are not touched.
// Mottos were collected once per translation of the motto; mottos.mjs now keeps one per holder.
// Hidden rows keep status 'hidden' and raw.hidden_reason = 'duplicate' + raw.duplicate_of, so
// the decision is reversible.
import { db, rawOf } from "../lib.mjs";

const norm = (s) => (s ?? "").normalize("NFKC").toLowerCase().replace(/[\p{P}\p{S}\s]+/gu, "");

async function rows(prefix) {
  const out = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries")
      .select("id, source_key, media, year_start, first_seen_at, entry_texts(lang,title,is_original)")
      .like("source_key", `${prefix}%`).neq("status", "hidden")
      .gt("id", after).order("id").limit(1000);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  return out;
}

// Returns [{ row, of }] : rows to hide and the source_key they duplicate.
export async function findDuplicates() {
  const hide = [];
  // seed vs Wikidata
  const seed = await rows("seed:");
  if (seed.length) {
    const wd = await rows("wikidata:Q");
    const idx = new Map();
    for (const r of wd) for (const t of r.entry_texts) if (t.lang === "en" || t.lang === "ja") {
      const k = t.lang + "|" + norm(t.title);
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(r);
    }
    for (const s of seed) {
      const cands = s.entry_texts.filter((t) => t.lang === "en" || t.lang === "ja")
        .flatMap((t) => idx.get(t.lang + "|" + norm(t.title.replace(/[（(][^）)]*[）)]\s*$/, ""))) ?? []);
      const m = cands.find((w) => w.year_start === s.year_start);
      if (m) hide.push({ row: s, of: m.source_key });
    }
  }
  // quotes
  const quotes = await rows("wikiquote:");
  quotes.sort((a, b) => (a.first_seen_at < b.first_seen_at ? -1 : a.first_seen_at > b.first_seen_at ? 1 : a.source_key < b.source_key ? -1 : 1));
  const first = new Map();
  for (const q of quotes) {
    const o = q.entry_texts.find((t) => t.is_original) ?? q.entry_texts[0];
    const k = norm(o?.title);
    if (k.length < 12) continue; // too short to call the same quotation
    if (first.has(k)) hide.push({ row: q, of: first.get(k).source_key });
    else first.set(k, q);
  }
  return hide;
}

export async function crawl(run) {
  // Compares everything with everything, so it reads every title: weekly.
  if (!run.refresh) { console.log("duplicates: only on refresh nights"); return; }
  const hide = await findDuplicates();
  const raws = await rawOf(hide.map((h) => h.row.id));
  for (let i = 0; i < hide.length; i += 100) {
    const batch = hide.slice(i, i + 100).map(({ row, of }) => ({
      id: row.id, source_key: row.source_key, media: row.media, status: "hidden",
      raw: { ...(raws.get(row.id) ?? {}), hidden_reason: "duplicate", duplicate_of: of },
    }));
    const { error } = await db.from("entries").upsert(batch, { onConflict: "id" });
    if (error) throw error;
  }
  run.updated = hide.length;
  console.log(`duplicates: ${hide.length} hidden (${hide.filter((h) => h.row.source_key.startsWith("seed:")).length} seed, ${hide.filter((h) => h.row.source_key.startsWith("wikiquote:")).length} quotes)`);
}
