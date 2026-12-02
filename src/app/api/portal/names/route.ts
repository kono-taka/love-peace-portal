import { connection, type NextRequest } from "next/server";
import { cached, dbFailed } from "@/lib/page-all";
import { getNamesIndex } from "@/lib/names-index";

// Names of people in the collection, for the credits roll: {total, page, pages, names:[[label, lang]]}.
// The list itself is built and cached in lib/names-index.ts; the names page reads every page.
export const maxDuration = 120;
const PER_PAGE = 60000;
export async function GET(req: NextRequest) {
  await connection();
  let names: [string, string][];
  try { names = await getNamesIndex(); } catch (e) { return dbFailed(e); }
  if (!names.length) return Response.json({ total: 0, names: [] }, { status: 503 });
  const pages = Math.max(1, Math.ceil(names.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1));
  return Response.json({ total: names.length, page, pages, names: names.slice((page - 1) * PER_PAGE, page * PER_PAGE) }, { headers: cached });
}
