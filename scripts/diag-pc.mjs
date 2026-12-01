// PC-width render of the live page: timing of data.js, console/page errors, what is visible.
import { chromium, webkit, firefox } from "playwright";
import fs from "node:fs";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
fs.mkdirSync("shots", { recursive: true });
for (let i = 0; i < 3; i++) { const t = Date.now(); const r = await fetch(`${base}/api/portal/data.js`); const b = await r.text(); console.log(`data.js try${i}: ${r.status} ${Date.now() - t}ms len=${b.length} cache=${r.headers.get("x-vercel-cache")} cc=${r.headers.get("cache-control")}`); }
for (const [bn, bt] of [["webkit", webkit], ["firefox", firefox], ["chromium", chromium]]) {
const browser = await bt.launch();
for (const w of [1440]) {
  const page = await browser.newPage({ locale: "ja-JP", viewport: { width: w, height: 1000 } });
  const msgs = [];
  page.on("pageerror", (e) => msgs.push("pageerror: " + e.message + " @ " + (e.stack || "").split("\n").slice(0, 3).join(" | ")));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") msgs.push(m.type() + ": " + m.text()); });
  page.on("requestfailed", (r) => msgs.push("failed: " + r.url().slice(0, 120) + " " + r.failure()?.errorText));
  const t = Date.now();
  await page.goto(base + "/", { waitUntil: "load", timeout: 90000 }).catch((e) => msgs.push("goto: " + e.message));
  console.log(`--- ${bn} ${w}px load ${Date.now() - t}ms`);
  for (const s of [2, 8]) {
    await page.waitForTimeout(s * 1000);
    const st = await page.evaluate(() => ({ h: document.body.scrollHeight, secs: [...document.querySelectorAll("section")].filter((e) => !e.hidden && e.offsetHeight > 0).length, tag: document.getElementById("tagline")?.innerText?.slice(0, 40), raw: typeof RAW !== "undefined" ? RAW.length : "none", busy: performance.now() | 0 }));
    console.log(`  after ${s}s: ${JSON.stringify(st)}`);
  }
  const resp = await page.evaluate(async () => { const t = performance.now(); await new Promise((r) => requestAnimationFrame(() => r())); return performance.now() - t; }).catch((e) => "eval failed " + e.message);
  console.log(`  rAF latency: ${resp}`);
  await page.screenshot({ path: `shots/pc-${bn}-${w}.png` });
  for (const m of [...new Set(msgs)].slice(0, 20)) console.log("  " + m.slice(0, 300));
  await page.close();
}
await browser.close();
}
