import { connection, type NextRequest } from "next/server";
import { getListIndex } from "@/lib/list-index";

// Every visible record of one category as [year | null, title | null], for sections that
// show all names of a field at once (e.g. the treaties section).
//   ?cat=<category>&lang=<site lang>
// Titles are Japanese for lang=ja and English otherwise, falling back to the other one.
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const cat = p.get("cat") ?? "";
  const lang = p.get("lang") ?? "en";
  if (!/^[a-z]{1,30}$/.test(cat)) return Response.json({ error: "bad request" }, { status: 400 });
  const rows = (await getListIndex())
    .filter((r) => r[1] === cat)
    .map((r) => [r[2], (lang === "ja" ? r[3] || r[4] : r[4] || r[3]) ?? null] as const)
    .sort((a, b) => (a[0] ?? Infinity) - (b[0] ?? Infinity));
  return Response.json({ total: rows.length, rows }, { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
