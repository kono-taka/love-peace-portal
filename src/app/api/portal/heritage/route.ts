import { connection } from "next/server";
import { cached, storageText } from "@/lib/page-all";

// Images of freely reusable museum, library and archive objects found by peace / love
// (crawler/sources/images-heritage.mjs): {at, counts, items: [{s, w, t, y, img, url, by, lic}]}.
// s = europeana | japansearch, img = thumbnail on the holder's server, by = holder, lic = licence.
// Read from the public Storage file the crawler writes; the totals live in METRICS.
export async function GET() {
  await connection();
  const text = await storageText("images/heritage/latest.json.gz");
  if (text === null) return Response.json(null, { status: 404 });
  return new Response(text, { headers: { "content-type": "application/json; charset=utf-8", ...cached } });
}
