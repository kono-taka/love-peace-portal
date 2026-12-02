import { connection, type NextRequest } from "next/server";
import { cached } from "@/lib/page-all";
import { getQuotes } from "@/lib/quotes-index";

// Collected quotations (see lib/quotes-index.ts); the list is cached per language for hours.
export const maxDuration = 120;
export async function GET(req: NextRequest) {
  await connection();
  const raw = req.nextUrl.searchParams.get("lang") ?? "";
  const lang = /^[a-z]{2,3}$/.test(raw) ? raw : "";
  const out = await getQuotes(lang);
  if (!out) return Response.json([], { status: 503 });
  return Response.json(out, { headers: cached });
}
