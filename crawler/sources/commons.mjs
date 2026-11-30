// Wikimedia Commons rights check. For entries whose Wikidata item has an image,
// read the file's licence, author and credit, and store them with the asset.
// Only PD, CC0, CC BY and CC BY-SA are marked 'ok' (only 'ok' assets are publicly
// readable). Logos, coats of arms, flags and album/record covers are always excluded.
import { db, getJSON, sleep } from "../lib.mjs";

const API = "https://commons.wikimedia.org/w/api.php";
const FREE = [/^CC0/i, /^Public domain/i, /^PD/i, /^CC BY(-SA)? \d/i, /^CC BY(-SA)?$/i];
const EXCLUDE = /\b(logo|logos|coat[s]? of arms|flag[s]?|album cover|record cover|cover art|jacket)\b/i;
const strip = (h) => (h ? h.replace(/<[^>]+>/g, "").trim() : null);

export async function crawl(run, _key, { limit = 500 } = {}) {
  // Entries with an image named in raw.image and no asset yet.
  const { data: rows, error } = await db
    .from("entries")
    .select("id, raw, assets(id)")
    .not("raw->>image", "is", null)
    .limit(limit);
  if (error) throw error;
  const todo = rows.filter((r) => !r.assets?.length);
  for (const r of todo) {
    const file = `File:${r.raw.image}`;
    const j = await getJSON(`${API}?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600&titles=${encodeURIComponent(file)}`);
    const page = Object.values(j.query?.pages ?? {})[0];
    const ii = page?.imageinfo?.[0];
    run.fetched++;
    if (!ii) continue;
    const m = ii.extmetadata ?? {};
    const license = strip(m.LicenseShortName?.value) ?? "unknown";
    const cats = m.Categories?.value ?? "";
    const excluded = EXCLUDE.test(r.raw.image.replace(/_/g, " ")) || EXCLUDE.test(cats);
    const ok = !excluded && FREE.some((re) => re.test(license));
    const { error: ae } = await db.from("assets").upsert({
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
    }, { onConflict: "entry_id,original_url" });
    if (ae) throw ae;
    run.inserted++;
    await sleep(300);
  }
}
