import { connection, type NextRequest } from "next/server";
import { getCategoryIndex, getListIndex } from "@/lib/list-index";
import { cached, dbFailed } from "@/lib/page-all";

// Every visible record of one category as [year | null, title | null], for sections that
// show all names of a field at once (e.g. the treaties section).
//   ?cat=<category>&lang=<site lang>
//   ?cat=all&dated=1 — every record that has a year, as [year, title, category] (the long
//   chronology page). dated=1 also works with one category.
// Titles are Japanese for lang=ja and English otherwise, falling back to the other one.
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const cat = p.get("cat") ?? "";
  const lang = p.get("lang") ?? "en";
  const dated = p.get("dated") === "1";
  if (!/^[a-z]{1,30}$/.test(cat)) return Response.json({ error: "bad request" }, { status: 400 });
  // The answer has only two forms (Japanese titles, or English ones), so every other site
  // language is sent to lang=en: the CDN then keeps 2 copies instead of 8, and the six other
  // languages never meet a cold read of the whole index (2026-12-02: lang=pt took 60 s and 504).
  if (lang !== "ja" && lang !== "en") {
    const u = req.nextUrl.clone();
    u.searchParams.set("lang", "en");
    return new Response(null, { status: 308, headers: { location: u.toString(), ...cached } });
  }
  const all = cat === "all";
  let index;
  try {
    index = all ? await getListIndex() : await getCategoryIndex(cat);
  } catch (e) {
    return dbFailed(e);
  }
  const rows = index
    .filter((r) => (all || r[1] === cat) && (!dated || r[2] !== null))
    .map((r) => {
      const title = (lang === "ja" ? r[3] || r[4] : r[4] || r[3]) ?? null;
      return all ? [r[2], title, r[1]] : [r[2], title];
    })
    .sort((a, b) => ((a[0] as number | null) ?? Infinity) - ((b[0] as number | null) ?? Infinity));
  return Response.json({ total: rows.length, rows }, { headers: cached });
}
