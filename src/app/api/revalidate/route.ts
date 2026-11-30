import { revalidateTag } from "next/cache";

// Called by the crawl workflow after new data lands, so the site updates itself.
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("unauthorized", { status: 401 });
  }
  revalidateTag("entries", "max");
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}
