import { connection } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached } from "@/lib/page-all";

// Every record that has coordinates: [[lat, lon, year|null]], 2 decimals (~1 km).
export const maxDuration = 120;
export async function GET() {
  await connection();
  const db = publicClient();
  if (!db) return Response.json([], { status: 503 });
  const rows = await pageEntries<{ id: string; lat: number; lon: number; year_start: number | null }>(
    db, "id, lat, lon, year_start", (q) => q.not("lat", "is", null).not("lon", "is", null));
  const r2 = (x: number) => Math.round(x * 100) / 100;
  return Response.json(rows.map((r) => [r2(r.lat), r2(r.lon), r.year_start]), { headers: cached });
}
