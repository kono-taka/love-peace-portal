// Vercel Cron (vercel.json) calls this once a day and it starts the crawl workflow on GitHub.
// GitHub's own schedule started the 02:37 JST run six hours late or not at all (2026-11-30..12-02),
// and a late run lands in the busy hours of the day and slows the site.
// Vercel sends "Authorization: Bearer $CRON_SECRET"; GH_DISPATCH_TOKEN is a fine-grained token
// with Actions read/write on this repository only. Both are set in Vercel (Production).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("unauthorized", { status: 401 });
  }
  const token = process.env.GH_DISPATCH_TOKEN;
  if (!token) return Response.json({ error: "GH_DISPATCH_TOKEN is not set" }, { status: 500 });
  const res = await fetch("https://api.github.com/repos/kono-taka/love-peace-portal/actions/workflows/crawl.yml/dispatches", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "love-peace-portal-cron",
    },
    body: JSON.stringify({ ref: "main", inputs: { task: "crawl" } }),
  });
  if (res.status !== 204) {
    const body = (await res.text()).slice(0, 300);
    console.error("crawl dispatch failed", res.status, body);
    return Response.json({ error: "dispatch failed", status: res.status, body }, { status: 502 });
  }
  return Response.json({ dispatched: true, at: new Date().toISOString() });
}
