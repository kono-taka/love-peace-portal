// Renders the site's share cards (og:image) into public/og/: top.png and one per page path
// (src/lib/site-pages.json). The dots come from the live data (/api/portal/data.js): the
// database's counts per category and year, plus the counted songs (music) and papers (research).
// Run from GitHub Actions (.github/workflows/og-images.yml); needs Playwright with Chromium.
import fs from "node:fs";
import { chromium } from "playwright";
import site from "../src/lib/site-pages.json" with { type: "json" };

const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const res = await fetch(`${base}/api/portal/data.js`);
const js = await res.text();
if (!res.ok || !/DBSTATS\s*=/.test(js)) throw new Error(`data.js: status ${res.status}`);
const d = new Function(`${js};return {DBSTATS,METRICS:typeof METRICS!=="undefined"?METRICS:null,COUNTED:typeof COUNTED!=="undefined"?COUNTED:null}`)();

const ybc = {};
const add = (cat, byYear) => {
  const m = (ybc[cat] ??= {});
  for (const [y, n] of Object.entries(byYear ?? {})) if (/^-?\d+$/.test(y) && +y <= new Date().getUTCFullYear()) m[y] = (m[y] ?? 0) + (n | 0);
};
for (const [c, m] of Object.entries(d.DBSTATS.byYearCat ?? {})) add(c, m);
add("music", d.COUNTED?.songs?.byYear);
add("research", d.METRICS?.v?.["openalex:peace_works_by_year"]);
const dots = Object.values(ybc).reduce((s, m) => s + Object.values(m).reduce((a, b) => a + b, 0), 0);
console.log(`dots: ${dots}`);
if (dots < 1000) throw new Error("too few dots, data.js looks wrong");

const out = new URL("../public/og/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(new URL("og/card.html", import.meta.url).href);
const jobs = [["top", { ink: null, label: null }], ...Object.entries(site.pages).map(([slug, p]) => [slug, { ink: p.cat ? [p.cat] : null, label: p.en }])];
for (const [name, j] of jobs) {
  await page.evaluate((a) => window.draw(a), { ybc, ...j });
  await page.screenshot({ path: new URL(`${name}.png`, out).pathname, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`wrote public/og/${name}.png`);
}
await browser.close();
