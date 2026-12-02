import fs from "node:fs/promises";
import path from "node:path";
import { type NextRequest } from "next/server";
import site from "@/lib/site-pages.json";

// Every page of the site is the one live design (public/live/index.html); src/proxy.ts sends
// "/" and each page path here as /api/page/<page>. This hands back that file with the page's own
// share tags (title, url, og:image), since link previews read the HTML and run no script.
// One card for every language (たか 2026-12-02: global), so the tags are in English.
// Cards: public/og/<page>.png, drawn from the data by scripts/og-images.mjs.

const ORIGIN = "https://lovepeace.hinoharahiro.com";
const BRAND = "LOVE & PEACE PORTAL";
const DESC = "Artifacts of humanity and LOVE & PEACE, gathered from around the world";
const pages = site.pages as Record<string, { cat?: string; en: string }>;

let file: Promise<string> | null = null;
const live = () => (file ??= fs.readFile(path.join(process.cwd(), "public/live/index.html"), "utf8").catch((e) => { file = null; throw e; }));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function tags(p: string | null) {
  const name = p ? pages[p].en : null;
  const title = name ? `${name} | ${BRAND}` : BRAND;
  const url = `${ORIGIN}/${p ?? ""}`;
  const img = `${ORIGIN}/og/${p ?? "top"}.png`;
  const alt = name ? `${BRAND}: ${name}` : BRAND;
  return {
    title,
    meta:
      `<link rel="canonical" href="${url}">` +
      `<meta property="og:site_name" content="${esc(BRAND)}">` +
      `<meta property="og:title" content="${esc(title)}">` +
      `<meta property="og:description" content="${esc(DESC)}">` +
      `<meta property="og:type" content="website">` +
      `<meta property="og:url" content="${url}">` +
      `<meta property="og:image" content="${img}">` +
      `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` +
      `<meta property="og:image:alt" content="${esc(alt)}">` +
      `<meta name="twitter:card" content="summary_large_image">` +
      `<meta name="twitter:title" content="${esc(title)}">` +
      `<meta name="twitter:description" content="${esc(DESC)}">` +
      `<meta name="twitter:image" content="${img}">`,
  };
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ p?: string[] }> }) {
  const q = (await ctx.params).p?.[0];
  const p = q && Object.hasOwn(pages, q) ? q : null;
  let html: string;
  try {
    html = await live();
  } catch {
    // Not bundled with the function for some reason: the static file still serves the page.
    const r = await fetch(new URL("/live/index.html", req.nextUrl.origin));
    if (!r.ok) return new Response("Not found", { status: 404 });
    html = await r.text();
  }
  const t = tags(p);
  html = html
    .replace(/<meta (property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(t.title)}</title>${t.meta}`);
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      // Same file until the next deploy, which clears the CDN.
      "cache-control": "public, max-age=0, must-revalidate",
      "cdn-cache-control": "public, s-maxage=31536000",
    },
  });
}
