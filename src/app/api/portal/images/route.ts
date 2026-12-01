import { connection } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached } from "@/lib/page-all";
import { commonsThumb } from "@/lib/portal-data";

// Every openly licensed image in the collection, for the images page wall:
//   {total, items: [[src, ratio(height/width), year | null, titleJa | null, titleEn | null, page, author, licence]]}
// Link-preview images (licence og:image) are left out: they belong to the web pages section.
// One item per image file. Order is by record id (random UUIDs) — never ranked.
export const maxDuration = 120;

type Row = {
  id: string;
  year_start: number | null;
  entry_texts: { lang: string; title: string }[];
  assets: { file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null }[];
};

export async function GET() {
  await connection();
  const db = publicClient();
  if (!db) return Response.json({ total: 0, items: [] }, { status: 503 });
  const rows = await pageEntries<Row>(
    db,
    "id, year_start, entry_texts(lang,title), assets!inner(file_url,original_url,license,author,width,height)",
    (q) => q.eq("assets.kind", "image").neq("assets.license", "og:image").not("assets.file_url", "is", null),
  );
  const seen = new Set<string>();
  const items: unknown[] = [];
  for (const r of rows) {
    const t = (l: string) => r.entry_texts.find((x) => x.lang === l)?.title ?? null;
    for (const a of r.assets) {
      if (!a.file_url || seen.has(a.file_url) || !a.width || !a.height) continue;
      seen.add(a.file_url);
      items.push([commonsThumb(a.file_url, a.width), +(a.height / a.width).toFixed(3), r.year_start, t("ja"), t("en"), a.original_url, a.author ?? "", a.license]);
    }
  }
  return Response.json({ total: items.length, items }, { headers: cached });
}
