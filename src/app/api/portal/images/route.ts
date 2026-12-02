import { connection } from "next/server";
import { publicClient } from "@/lib/supabase";
import { cached, retry, dbFailed, storageText } from "@/lib/page-all";
import { commonsThumb } from "@/lib/entry-row";

// Every openly licensed image in the collection, for the images page wall:
//   {total, items: [[src, ratio(height/width), year | null, titleJa | null, titleEn | null, page, author, licence]]}
// Link-preview images (licence og:image) are left out: they belong to the web pages section.
// One item per image file. Order is by asset id (random UUIDs) — never ranked.
export const maxDuration = 120;

// Read from the assets table itself (2026-12-02): going through entries with assets!inner
// scanned every entry and took over a minute, past the page's wait. Paged by asset id in
// 16 ranges side by side, like pageEntries.
type Row = {
  id: string;
  file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null;
  entries: { year_start: number | null; entry_texts: { lang: string; title: string }[] } | null;
};
const HEX = "0123456789abcdef";

export async function GET() {
  await connection();
  // The daily image-tones job (scripts/image-tones.mjs) writes this same list to Storage;
  // reading the database here still took over a minute on 2026-12-02, so the file comes first.
  const file = await storageText("images/commons/latest.json.gz");
  if (file) return new Response(file, { headers: { "content-type": "application/json; charset=utf-8", ...cached } });
  const db = publicClient();
  if (!db) return Response.json({ total: 0, items: [] }, { status: 503 });
  let rows: Row[];
  try {
    const part = async (i: number) => {
      const out: Row[] = [];
      let after = `${HEX[i]}0000000-0000-0000-0000-000000000000`, first = true;
      const before = i < 15 ? `${HEX[i + 1]}0000000-0000-0000-0000-000000000000` : null;
      for (;;) {
        const rs = await retry(async () => {
          let q = db.from("assets").select("id, file_url, original_url, license, author, width, height, entries(year_start, entry_texts(lang,title))")
            .eq("kind", "image").neq("license", "og:image").not("file_url", "is", null);
          q = first ? q.gte("id", after) : q.gt("id", after);
          if (before) q = q.lt("id", before);
          const { data, error } = await q.order("id").limit(1000);
          if (error) throw error;
          return (data ?? []) as unknown as Row[];
        });
        out.push(...rs);
        if (rs.length < 1000) return out;
        after = rs[rs.length - 1].id;
        first = false;
      }
    };
    rows = (await Promise.all(HEX.split("").map((_, i) => part(i)))).flat();
  } catch (e) {
    return dbFailed(e);
  }
  const seen = new Set<string>();
  const items: unknown[] = [];
  for (const a of rows) {
    if (!a.file_url || seen.has(a.file_url) || !a.width || !a.height) continue;
    seen.add(a.file_url);
    const t = (l: string) => a.entries?.entry_texts.find((x) => x.lang === l)?.title ?? null;
    items.push([commonsThumb(a.file_url, a.width), +(a.height / a.width).toFixed(3), a.entries?.year_start ?? null, t("ja"), t("en"), a.original_url, a.author ?? "", a.license]);
  }
  return Response.json({ total: items.length, items }, { headers: cached });
}
