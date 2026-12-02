import { connection, type NextRequest } from "next/server";
import { getDayIndex } from "@/lib/day-index";
import { cached as headers } from "@/lib/page-all";

// Traces dated to the day, by calendar day (for the "days" section).
//   no md     → { total, counts: { "MM-DD": n, … } }
//   ?md=MM-DD → { md, total, rows: [[year, title | null], …] } oldest first
//   ?all=1    → { total, rows: [["MM-DD", year, title | null], …] } by day, then oldest first (the /observances page lists all 366 days)
// Titles are Japanese for lang=ja and English otherwise, falling back to the other one.
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const md = p.get("md") ?? "";
  const lang = p.get("lang") ?? "en";
  if (md && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(md)) return Response.json({ error: "bad request" }, { status: 400 });
  const idx = await getDayIndex();
  const pick = (r: (typeof idx)[number]) => (lang === "ja" ? r[2] || r[3] : r[3] || r[2]) ?? null;
  if (p.get("all") === "1") {
    const rows = idx.map((r) => [r[0], r[1], pick(r)] as const)
      .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
    return Response.json({ total: rows.length, rows }, { headers });
  }
  if (!md) {
    const counts: Record<string, number> = {};
    for (const r of idx) counts[r[0]] = (counts[r[0]] ?? 0) + 1;
    return Response.json({ total: idx.length, counts }, { headers });
  }
  const rows = idx.filter((r) => r[0] === md)
    .map((r) => [r[1], pick(r)] as const)
    .sort((a, b) => a[0] - b[0]);
  return Response.json({ md, total: rows.length, rows }, { headers });
}
