// Phone emulation (390×844, touch, DPR 3) with 4× CPU throttling: load time, startup
// script, and frame rate at several scroll depths (each section has started by then).
import { chromium, devices } from "playwright";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices["iPhone 13"], locale: "ja-JP" });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const cdp = await ctx.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await cdp.send("Performance.enable");
const t0 = Date.now();
await page.goto(base + "/", { waitUntil: "load", timeout: 120000 });
const load = Date.now() - t0;
const m = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
const fps = () => page.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); (function f() { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else ok(Math.round(n / 2)); })(); }));
const height = await page.evaluate(() => document.documentElement.scrollHeight);
const out = [];
for (let y = 0; y < height; y += Math.round(height / 12)) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y);
  await page.waitForTimeout(1200);
  const label = await page.evaluate(() => { const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const s = el?.closest("section,[id]"); return s?.id || s?.className?.toString().slice(0, 20) || "?"; });
  out.push(`${label}@${y}:${await fps()}fps`);
}
const m2 = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
console.log(`PHONE load=${load}ms startupScriptMs=${Math.round(m.ScriptDuration * 1000)} totalScriptMs=${Math.round(m2.ScriptDuration * 1000)} height=${height}`);
console.log(`PHONE fps: ${out.join(" ")}`);
console.log(`PHONE errors: ${errors.length ? errors.join(" | ") : "none"}`);
await browser.close();
