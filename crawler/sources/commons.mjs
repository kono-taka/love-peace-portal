// Wikimedia Commons rights check. For entries whose Wikidata item has an image,
// read the file's licence, author and credit, and store them with the asset.
// Only PD, CC0, CC BY and CC BY-SA are marked 'ok' (only 'ok' assets are publicly
// readable). Logos, coats of arms, flags and album/record covers are always excluded.
import { db, getJSON, sleep, scope } from "../lib.mjs";

const API = "https://commons.wikimedia.org/w/api.php";
const FREE = [/^CC0/i, /^Public domain/i, /^PD/i, /^CC BY(-SA)? \d/i, /^CC BY(-SA)?$/i];
const EXCLUDE = /\b(logo|logos|coat[s]? of arms|flag[s]?|album cover|record cover|cover art|jacket)\b/i;
const strip = (h) => (h ? h.replace(/<[^>]+>/g, "").trim() : null);
const norm = (t) => t.replace(/_/g, " ").replace(/^File:/i, "");

async function pending(run, limit) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await scope(run, db
      .from("entries")
      // Only the file name: the whole raw JSON of every record with an image was most of this read.
      .select("id, image:raw->>image, assets(id)")
      .not("raw->>image", "is", null))
      .order("id")
      .range(from, from + 999);
    if (error) throw error;
    out.push(...data.filter((r) => !r.assets?.length));
    if (data.length < 1000 || (limit && out.length >= limit)) return limit ? out.slice(0, limit) : out;
  }
}

export async function crawl(run, _key, { limit } = {}) {
  const todo = await pending(run, limit);
  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50);
    const titles = batch.map((r) => `File:${r.image}`);
    const j = await getJSON(`${API}?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600&titles=${encodeURIComponent(titles.join("|"))}`);
    // Map normalised/redirected titles back to the file names we asked for.
    const alias = new Map();
    for (const n of j.query?.normalized ?? []) alias.set(norm(n.to), norm(n.from));
    const info = new Map();
    for (const p of Object.values(j.query?.pages ?? {})) {
      if (p.imageinfo?.[0]) info.set(alias.get(norm(p.title)) ?? norm(p.title), p.imageinfo[0]);
    }
    const rows = [];
    for (const r of batch) {
      run.fetched++;
      const ii = info.get(norm(r.image));
      if (!ii) continue;
      const m = ii.extmetadata ?? {};
      const license = strip(m.LicenseShortName?.value) ?? "unknown";
      const cats = m.Categories?.value ?? "";
      const excluded = EXCLUDE.test(norm(r.image)) || EXCLUDE.test(cats);
      const ok = !excluded && FREE.some((re) => re.test(license));
      rows.push({
        entry_id: r.id,
        kind: "image",
        original_url: ii.descriptionurl,
        file_url: ii.thumburl ?? ii.url,
        width: ii.thumbwidth ?? ii.width,
        height: ii.thumbheight ?? ii.height,
        license,
        license_url: m.LicenseUrl?.value ?? null,
        author: strip(m.Artist?.value),
        credit_line: [strip(m.Artist?.value), license, "via Wikimedia Commons"].filter(Boolean).join(" / "),
        rights_status: ok ? "ok" : "rejected",
        rights_checked_at: new Date().toISOString(),
      });
    }
    if (rows.length) {
      const { error } = await db.from("assets").upsert(rows, { onConflict: "entry_id,original_url" });
      if (error) throw error;
      run.inserted += rows.length;
    }
    await sleep(500);
  }
}
