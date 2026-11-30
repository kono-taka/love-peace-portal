// Temporary probe: what one 15-minute GDELT GKG file holds (sizes, titles, themes).
import { execSync } from "node:child_process";
import fs from "node:fs";
for (const feed of ["lastupdate.txt", "lastupdate-translation.txt"]) {
  const t = await (await fetch(`http://data.gdeltproject.org/gdeltv2/${feed}`)).text();
  console.log(feed, t);
  let url = t.split("\n").find((l) => l.includes(".gkg.csv.zip")).split(" ")[2];
  const stamp = url.match(/(\d{14})/)[1];
  const prev = new Date(Date.UTC(+stamp.slice(0,4), +stamp.slice(4,6)-1, +stamp.slice(6,8), +stamp.slice(8,10), +stamp.slice(10,12)) - 15*60e3).toISOString().replace(/[-:T]/g,"").slice(0,14);
  url = url.replace(stamp, prev);
  const res = await fetch(url); console.log(url, res.status, res.headers.get("content-type"));
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync("g.zip", buf);
  const csv = execSync("unzip -p g.zip", { maxBuffer: 1e9 }).toString("utf8");
  const rows = csv.split("\n").filter(Boolean).map((l) => l.split("\t"));
  console.log("zip KB", buf.length >> 10, "csv KB", csv.length >> 10, "rows", rows.length, "cols", rows[0].length);
  const title = (r) => (r[26] || "").match(/<PAGE_TITLE>(.*?)<\/PAGE_TITLE>/)?.[1] ?? null;
  const withT = rows.filter(title);
  console.log("with title", withT.length);
  const themeHits = {};
  for (const r of rows) for (const th of (r[7] || "").split(";")) if (/PEACE|LOVE|CEASEFIRE|RECONCIL/.test(th)) themeHits[th] = (themeHits[th] ?? 0) + 1;
  console.log("themes", JSON.stringify(themeHits));
  const langs = {};
  for (const r of rows) { const l = (r[25] || "").match(/srclc:(\w+)/)?.[1] ?? "eng"; langs[l] = (langs[l] ?? 0) + 1; }
  console.log("langs", JSON.stringify(langs));
  const peaceTheme = rows.filter((r) => /(^|;)(PEACE|[A-Z_]*PEACE[A-Z_]*)(;|$)/.test(r[7] || ""));
  console.log("rows with a PEACE theme", peaceTheme.length);
  for (const r of peaceTheme.slice(0, 3)) console.log(" ", (r[25] || "").match(/srclc:(\w+)/)?.[1] ?? "eng", "|", title(r), "|", r[4].slice(0, 80));
  const byLang = {};
  for (const r of rows) { const l = (r[25] || "").match(/srclc:(\w+)/)?.[1] ?? "eng"; (byLang[l] ??= []).push(title(r)); }
  for (const [l, ts] of Object.entries(byLang).slice(0, 40)) console.log("T", l, ts.length, "|", ts.slice(0, 3).join(" || ").slice(0, 300));
  const titleWord = rows.filter((r) => /\b(peace|love)\b/i.test(title(r) || ""));
  console.log("rows with peace/love in title", titleWord.length);
  for (const r of titleWord.slice(0, 8)) console.log(" ", title(r));
}
