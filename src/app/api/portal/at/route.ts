import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { cached } from "@/lib/page-all";
import { ENTRY_COLUMNS, entryRow, type EntryRecord } from "@/lib/entry-row";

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
    ? await db.from("entries").select(ENTRY_COLUMNS).eq("id", id)
    : { data: [], error: null };
  if (error) return Response.json({ error: "database", code: error.code }, { status: 502 });
  const r = data?.[0] as unknown as EntryRecord | undefined;
  if (!r) return Response.json({ row: null, img: null }, { status: 404, headers: { "cache-control": "public, s-maxage=600" } });
  return Response.json(entryRow(r), { headers: cached });
}
