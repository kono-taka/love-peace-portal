// Public Storage files (tone colours, link-preview lists) served through Vercel's cache, so each
// visitor no longer downloads them from Supabase. Every direct download counted toward the free
// plan's 5 GB egress, which was used up on 2026-12-02. Only the two public buckets the page reads.
const BASE = "https://jkdcaykjyxnstvkcqukb.supabase.co/storage/v1/object/public/";
const BUCKETS = new Set(["images", "ogp"]);

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  if (!path?.length || !BUCKETS.has(path[0]) || path.some((p) => !p || p === ".." || p.includes("\\"))) {
    return new Response("not found", { status: 404 });
  }
  const res = await fetch(BASE + path.map(encodeURIComponent).join("/"), { cache: "no-store" });
  if (!res.ok) return new Response(null, { status: res.status === 400 || res.status === 404 ? 404 : 502, headers: { "cache-control": "public, s-maxage=60" } });
  return new Response(res.body, {
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/json",
      "cache-control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
