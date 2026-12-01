import { connection } from "next/server";
import { gunzipSync } from "node:zlib";
import { cached } from "@/lib/page-all";

// The day's news headlines that mention peace or love (crawler/sources/news-gdelt.mjs):
// {day, at, counts: {peace, love, all}, items: [[title, lang, url, w]]}, in the order GDELT saw them.
// Read from the public Storage file the crawler writes once a day.
export async function GET() {
  await connection();
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return Response.json(null, { status: 503 });
  const res = await fetch(`${base}/storage/v1/object/public/news/gdelt/latest.json.gz`, { cache: "no-store" });
  if (!res.ok) return Response.json(null, { status: 404 });
  const buf = Buffer.from(await res.arrayBuffer());
  // Storage may hand the file back already decompressed; gzip data starts with 1f 8b.
  const text = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
  return new Response(text, { headers: { "content-type": "application/json; charset=utf-8", ...cached } });
}
