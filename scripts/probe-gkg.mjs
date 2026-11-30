// Temporary probe: what one 15-minute GDELT GKG file holds (sizes, titles, themes).
import { execSync } from "node:child_process";
import fs from "node:fs";
for (const feed of ["lastupdate.txt", "lastupdate-translation.txt"]) {
  const t = await (await fetch(`http://data.gdeltproject.org/gdeltv2/${feed}`)).text();
  console.log(feed, t);
  const url = t.split("\n").find((l) => l.includes(".gkg.csv.zip")).split(" ")[2];
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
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
  for (const r of peaceTheme.slice(0, 15)) console.log(" ", (r[25] || "").match(/srclc:(\w+)/)?.[1] ?? "eng", "|", title(r), "|", r[4].slice(0, 80));
  const titleWord = rows.filter((r) => /\b(peace|love)\b/i.test(title(r) || ""));
  console.log("rows with peace/love in title", titleWord.length);
  for (const r of titleWord.slice(0, 8)) console.log(" ", title(r));
}
