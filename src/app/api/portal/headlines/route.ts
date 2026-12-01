import { connection } from "next/server";
import { cached, storageText } from "@/lib/page-all";

// The day's news headlines that mention peace or love (crawler/sources/news-gdelt.mjs):
// {day, at, counts: {peace, love, all}, items: [[title, lang, url, w]]}, in the order GDELT saw them.
// Read from the public Storage file the crawler writes once a day.
export async function GET() {
  await connection();
  const text = await storageText("news/gdelt/latest.json.gz");
  if (text === null) return Response.json(null, { status: 404 });
  return new Response(text, { headers: { "content-type": "application/json; charset=utf-8", ...cached } });
}
