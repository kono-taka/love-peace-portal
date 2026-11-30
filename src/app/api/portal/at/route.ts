import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { commonsThumb } from "@/lib/portal-data";

// One record for the dot field: the k-th record (0-based, by id ascending) among the
// records whose year is y ("?" = no year). Same ordering and visibility as the counts
// in DBSTATS.byYearCat, so dot k of year y is this record.
// Response: { row: RAW-format row (14 fields) | null, img: {src,by,lic,page,ratio} | null }
export async function GET(req: NextRequest) {
  await connection();
  const y = req.nextUrl.searchParams.get("y") ?? "";
  const k = Number(req.nextUrl.searchParams.get("k"));
  if (!(y === "?" || /^-?\d{1,6}$/.test(y)) || !Number.isInteger(k) || k < 0 || k > 1e6) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const db = publicClient();
  if (!db) return Response.json({ row: null, img: null }, { status: 503 });
  // Two steps: find the id with a plain query (cheap on the indexes), then read the
  // record with its texts, sources and image.
  let q = db.from("entries").select("id");
  q = y === "?" ? q.is("year_start", null) : q.eq("year_start", Number(y));
  const { data: hit, error: e1 } = await q.order("id").range(k, k);
  if (e1) return Response.json({ error: "database", code: e1.code }, { status: 502 });
  const id = hit?.[0]?.id;
  const { data, error } = id
    ? await db.from("entries")
      .select("id, category, media, year_start, approx, lat, lon, first_seen_at, entry_texts(lang,title,summary), sources(url), assets(file_url,original_url,license,author,width,height)")
      .eq("id", id)
    : { data: [], error: null };
  if (error) return Response.json({ error: "database", code: error.code }, { status: 502 });
  const r = data?.[0];
  if (!r) return Response.json({ row: null, img: null }, { status: 404, headers: { "cache-control": "public, s-maxage=600" } });
  const texts = r.entry_texts as { lang: string; title: string; summary: string | null }[];
  const ja = texts.find((x) => x.lang === "ja");
  const en = texts.find((x) => x.lang === "en") ?? texts.find((x) => x.lang !== "ja") ?? ja;
  const src = (r.sources as { url: string }[])[0]?.url ?? null;
  const row = [r.category, r.year_start, r.approx ? 1 : 0, r.lat, r.lon, null, r.media, null, ja?.title ?? null, en?.title ?? null, ja?.summary ?? null, en?.summary ?? "", src, String(r.first_seen_at).slice(0, 10)];
  const a = (r.assets as { file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null }[])[0];
  const ratio = a?.width && a?.height ? +(a.height / a.width).toFixed(3) : a?.license === "og:image" ? 0.525 : null;
  const img = a?.file_url && ratio
    ? { src: a.license === "og:image" ? a.file_url : commonsThumb(a.file_url, a.width), by: a.author ?? "", lic: a.license, page: a.original_url, ratio }
    : null;
  return Response.json({ row, img }, { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
