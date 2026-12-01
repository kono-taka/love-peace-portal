import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached } from "@/lib/page-all";

// Every record that has coordinates: [[lat, lon, year|null]], 2 decimals (~1 km).
//   ?names=1&lang=<site lang> — [[lat, lon, year|null, title|null]] for the places page, which
//   lists every name under the map. Titles are Japanese for lang=ja and English otherwise,
//   falling back to the other one (as /api/portal/titles).
export const maxDuration = 120;
type Row = { id: string; lat: number; lon: number; year_start: number | null; entry_texts?: { lang: string; title: string }[] };
export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const names = p.get("names") === "1";
  const lang = p.get("lang") ?? "en";
  const db = publicClient();
  if (!db) return Response.json([], { status: 503 });
  const rows = await pageEntries<Row>(
    db, names ? "id, lat, lon, year_start, entry_texts(lang,title)" : "id, lat, lon, year_start",
    (q) => {
      const r = q.not("lat", "is", null).not("lon", "is", null);
      return names ? r.in("entry_texts.lang", ["ja", "en"]) : r;
    });
  const r2 = (x: number) => Math.round(x * 100) / 100;
  if (!names) return Response.json(rows.map((r) => [r2(r.lat), r2(r.lon), r.year_start]), { headers: cached });
  const title = (r: Row) => {
    const t = (l: string) => r.entry_texts?.find((x) => x.lang === l)?.title ?? null;
    return (lang === "ja" ? t("ja") || t("en") : t("en") || t("ja")) ?? null;
  };
  return Response.json(rows.map((r) => [r2(r.lat), r2(r.lon), r.year_start, title(r)]), { headers: cached });
}
