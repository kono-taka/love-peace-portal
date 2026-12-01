import { connection } from "next/server";
import { gunzipSync } from "node:zlib";
import { cached } from "@/lib/page-all";

// Images of freely reusable museum, library and archive objects found by peace / love
// (crawler/sources/images-heritage.mjs): {at, counts, items: [{s, w, t, y, img, url, by, lic}]}.
// s = europeana | japansearch, img = thumbnail on the holder's server, by = holder, lic = licence.
// Read from the public Storage file the crawler writes; the totals live in METRICS.
export async function GET() {
  await connection();
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return Response.json(null, { status: 503 });
  const res = await fetch(`${base}/storage/v1/object/public/images/heritage/latest.json.gz`, { cache: "no-store" });
  if (!res.ok) return Response.json(null, { status: 404 });
  const buf = Buffer.from(await res.arrayBuffer());
  const text = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
  return new Response(text, { headers: { "content-type": "application/json; charset=utf-8", ...cached } });
}
