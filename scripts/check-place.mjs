// Place section: does the page fetch /api/portal/geo when #place comes into view, and what is drawn.
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
fs.mkdirSync("shots", { recursive: true });
{
  const t = Date.now(); const r = await fetch(`${base}/api/portal/geo`); const j = await r.json().catch(() => null);
  console.log(`geo direct: ${r.status} ${Date.now() - t}ms n=${Array.isArray(j) ? j.length : "?"} cache=${r.headers.get("x-vercel-cache")} cc=${r.headers.get("cache-control")}`);
}
const b = await chromium.launch();
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const p = await b.newPage({ locale: "ja-JP", viewport: vp });
  const log = [];
  p.on("pageerror", (e) => log.push("pageerror: " + e.message));
  p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") log.push(m.type() + ": " + m.text().slice(0, 200)); });
  p.on("request", (r) => { if (r.url().includes("/api/portal/geo")) log.push(`geo request at ${Date.now() - t0}ms`); });
  p.on("response", (r) => { if (r.url().includes("/api/portal/geo")) log.push(`geo response ${r.status()} at ${Date.now() - t0}ms`); });
  p.on("requestfailed", (r) => { if (r.url().includes("/api/")) log.push(`failed ${r.url()} ${r.failure()?.errorText}`); });
  const t0 = Date.now();
  await p.goto(base + "/", { waitUntil: "load", timeout: 90000 });
  await p.waitForTimeout(2000);
  // Scroll down in steps like a person would until #place is on screen.
  for (let i = 0; i < 80; i++) {
    const inView = await p.evaluate(() => { const e = document.getElementById("place"); if (!e) return "missing"; const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
    if (inView === true || inView === "missing") { log.push(`#place in view after ${i} steps (${inView})`); break; }
    await p.mouse.wheel(0, 600); await p.waitForTimeout(120);
  }
  await p.waitForTimeout(8000);
  const st = await p.evaluate(() => {
    const e = document.getElementById("place"); if (!e) return null;
    return { hidden: e.hidden, h: e.offsetHeight, canvases: [...e.querySelectorAll("canvas")].map((c) => `${c.width}x${c.height}${c.offsetParent ? "" : " (not shown)"}`), svgCircles: e.querySelectorAll("svg circle").length, jvm: !!e.querySelector(".jvm-container, [class*=jvm]"), text: e.innerText.replace(/\s+/g, " ").slice(0, 200) };
  });
  console.log(`--- ${vp.width}px`);
  console.log("  " + JSON.stringify(st));
  for (const l of log) console.log("  " + l);
  await p.evaluate(() => document.getElementById("place")?.scrollIntoView());
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `shots/place-${vp.width}.png` });
  await p.close();
}
// /places: the names of places listed under the map (by longitude), in Japanese and English.
for (const loc of ["ja-JP", "en-US"]) {
  const p = await b.newPage({ locale: loc, viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  try {
    await p.goto(`${base}/places`, { waitUntil: "load", timeout: 90000 });
    for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, 600); await p.waitForTimeout(150); }
    await p.waitForTimeout(10000);
    const st = await p.evaluate(() => { const e = document.getElementById("geo-names"); const a = e ? [...e.querySelectorAll("a")] : []; return { lang: document.documentElement.lang, n: a.length, first: a.slice(0, 5).map((x) => x.textContent), last: a.slice(-3).map((x) => x.textContent) }; });
    console.log(`/places ${loc}: ${JSON.stringify(st)} errors=${errs.length ? [...new Set(errs)].join(" | ").slice(0, 200) : "none"}`);
    await p.evaluate(() => document.getElementById("geo-names")?.scrollIntoView());
    await p.waitForTimeout(800);
    await p.screenshot({ path: `shots/places-names-${loc}.png` });
  } catch (e) { console.log(`/places ${loc}: FAIL ${e.message.split("\n")[0]}`); }
  await p.close();
}
await b.close();
