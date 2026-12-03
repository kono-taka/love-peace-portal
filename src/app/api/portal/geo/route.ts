import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached, titleLangs, titlePair, storageText, dbFailed } from "@/lib/page-all";

// Every record that has coordinates: [[lat, lon, year|null]], 2 decimals (~1 km).
//   ?names=1&lang=<site lang> — [[lat, lon, year|null, title|null]] for the places page, which
//   lists every name under the map. Titles are Japanese for lang=ja and English otherwise,
//   falling back to the other one (as /api/portal/titles).
//
// 2026-12-03: the database stalled for a while after a deploy and this whole-table read answered
// 500 after 55 s, so the top map fell back to the few dozen sample points. Like data.js, the
// plain list (no names) is now built once by the workflows (?fresh=1, scripts/snapshot-data.sh)
// and stored as a public Storage file; a normal request hands that file back and reads the
// database only when the file is missing.
export const maxDuration = 120;
const SNAPSHOT = "news/portal/geo.json.gz";
type Row = { id: string; lat: number; lon: number; year_start: number | null; entry_texts?: { lang: string; title: string }[] };
export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const names = p.get("names") === "1";
  const secret = process.env.REVALIDATE_SECRET;
  const fresh = p.has("fresh");
  if (fresh && (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)) {
    return new Response("unauthorized", { status: 401 });
  }
  if (!names && !fresh) {
    const text = await storageText(SNAPSHOT, 8000);
    if (text?.startsWith("[[")) return new Response(text, { headers: { "content-type": "application/json", ...cached } });
  }
  const lang = p.get("lang") ?? "en";
  const db = publicClient();
  if (!db) return Response.json([], { status: 503 });
  let rows: Row[];
  try {
    rows = await pageEntries<Row>(
    db, names ? "id, lat, lon, year_start, entry_texts(lang,title)" : "id, lat, lon, year_start",
    (q) => {
      const r = q.not("lat", "is", null).not("lon", "is", null);
      return names ? titleLangs(r) : r;
    });
  } catch (e) {
    return dbFailed(e);
  }
  const r2 = (x: number) => Math.round(x * 100) / 100;
  if (!names) return Response.json(rows.map((r) => [r2(r.lat), r2(r.lon), r.year_start]), { headers: fresh ? { "cache-control": "no-store" } : cached });
  const title = (r: Row) => {
    const [ja, en] = titlePair(r.entry_texts);
    return (lang === "ja" ? ja || en : en || ja) ?? null;
  };
  return Response.json(rows.map((r) => [r2(r.lat), r2(r.lon), r.year_start, title(r)]), { headers: cached });
}
