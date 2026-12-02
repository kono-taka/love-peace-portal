// Build public/live/index.html from the design prototype template (design/prototype/),
// loading live database rows from /api/portal/data.js instead of the inlined sample data.
// Usage: node scripts/build-live.mjs   (after refreshing design/prototype/ from the design thread)
import fs from "node:fs";

const dir = new URL("../design/prototype/", import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, dir), "utf8");
let html = read("template2.html");

// Live data replaces the hand-made sample files.
html = html.replace("/*__DATA__*/", "").replace("/*__IMGS__*/", "").replace("/*__DATES__*/", "");
for (const [k, f] of [["I18N", "i18n.js"], ["NET", "net.js"], ["CHRONO", "chrono.js"]]) {
  html = html.replace(`/*__${k}__*/`, () => read(f));
}
// Load the data script right before the first inline <script> that used the placeholders.
const marker = "<script>\n";
const at = html.indexOf(marker, html.indexOf("d3.min.js"));
if (at < 0) throw new Error("main <script> not found");
html = html.slice(0, at) + '<script src="/api/portal/data.js"></script>\n' + html.slice(at);

// Compatibility: live rows carry no country (the portal does not group by country).
html = html.replace("reg:CTRY[r[5]][2]", "reg:(CTRY[r[5]]||[])[2]");
// Compatibility: with no images yet, skip the image field instead of animating an empty pool.
html = html.replace("DF.pool=xs;xs.forEach(", "if(!xs.length)return;DF.pool=xs;xs.forEach(");
// The "as of" date is the data's own timestamp.
html = html.replace(/const ASOF="[^"]*"/, 'const ASOF=(typeof DBSTATS!=="undefined"&&DBSTATS.asof||"").slice(0,10)');

// Description / share tags (the template has only a <title>). src/app/api/page swaps the share
// tags per page; these are the top page's. One share card for every language, in English.
const DESC = "世界中から集めた、人類と LOVE & PEACE の痕跡";
const OG_DESC = "Artifacts of humanity and LOVE &amp; PEACE, gathered from around the world";
const meta = `<meta name="description" content="${DESC}"><meta property="og:title" content="LOVE &amp; PEACE PORTAL"><meta property="og:description" content="${OG_DESC}"><meta property="og:type" content="website"><meta property="og:url" content="https://lovepeace.hinoharahiro.com/"><meta property="og:image" content="https://lovepeace.hinoharahiro.com/og/top.png"><meta name="twitter:card" content="summary_large_image">`;
// Standards mode and UTF-8 (the design template starts at <title>, which puts browsers in quirks mode).
if (!/^\s*<!doctype/i.test(html)) html = '<!doctype html><html lang="ja"><meta charset="utf-8">' + html;
// Phones lay the page out at their own width (without this, iPhone renders at 980px and scales down).
if (!html.includes('name="viewport"')) html = html.replace("</title>", '</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
if (!html.includes('name="description"')) html = html.replace("</title>", "</title>" + meta);
fs.writeFileSync(new URL("../public/live/index.html", import.meta.url), html);
console.log("wrote public/live/index.html", html.length, "bytes");
