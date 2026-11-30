// Measures the production top page: transfer sizes and times, and main-thread busy time.
import { chromium } from "playwright";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const browser = await chromium.launch();
for (const run of [1, 2]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const client = await page.context().newCDPSession(page);
  await client.send("Performance.enable");
  await client.send("Profiler.enable");
  await client.send("Profiler.setSamplingInterval", { interval: 1000 });
  await client.send("Profiler.start");
  const t0 = Date.now();
  await page.goto(base + "/", { waitUntil: "load", timeout: 120000 });
  const load = Date.now() - t0;
  await page.waitForTimeout(3000);
  const { profile } = await client.send("Profiler.stop");
  const self = new Map();
  const dt = profile.timeDeltas ?? [];
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  (profile.samples ?? []).forEach((id, i) => {
    const n = byId.get(id); const f = n.callFrame;
    const k = `${f.functionName || "(anon)"} ${f.url.split("/").pop().slice(0, 30)}:${f.lineNumber}`;
    self.set(k, (self.get(k) ?? 0) + (dt[i] ?? 0) / 1000);
  });
  const top = [...self].filter(([k]) => !/^\((idle|program|garbage collector)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 10);
  console.log("    profile top (self ms): " + top.map(([k, v]) => `${k}=${Math.round(v)}`).join(" | "));
  await page.waitForTimeout(5000);
  const res = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => [r.name.replace(location.origin, "").slice(0, 70), Math.round(r.transferSize / 1024), Math.round(r.encodedBodySize / 1024), Math.round(r.decodedBodySize / 1024), Math.round(r.duration)]));
  const nav = await page.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return { ttfb: Math.round(n.responseStart), html_kb: Math.round(n.decodedBodySize / 1024), dcl: Math.round(n.domContentLoadedEventEnd) }; });
  const m = Object.fromEntries((await client.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  // Long tasks over the next 5 s (animation cost while idle on screen)
  const busy = await page.evaluate(() => new Promise((ok) => { let t = 0, n = 0; const o = new PerformanceObserver((l) => { for (const e of l.getEntries()) { t += e.duration; n++; } }); o.observe({ type: "longtask" }); setTimeout(() => { o.disconnect(); ok({ longtasks: n, ms: Math.round(t) }); }, 5000); }));
  let frames = await page.evaluate(() => new Promise((ok) => { let n = 0; const t = performance.now(); (function f() { n++; if (performance.now() - t < 3000) requestAnimationFrame(f); else ok(Math.round(n / 3)); })(); }));
  console.log(`--- run ${run}: load=${load}ms ttfb=${nav.ttfb} dcl=${nav.dcl} html=${nav.html_kb}KB scriptMs=${Math.round(m.ScriptDuration * 1000)} layoutMs=${Math.round(m.LayoutDuration * 1000)} heapMB=${Math.round(m.JSHeapUsedSize / 1e6)} nodes=${m.Nodes}`);
  console.log(`    idle 5s: ${JSON.stringify(busy)} fps=${frames}`);
  for (const r of res.sort((a, b) => b[3] - a[3]).slice(0, 12)) console.log(`    ${r[0]} transfer=${r[1]}KB body=${r[2]}KB decoded=${r[3]}KB ${r[4]}ms`);
  const failed = await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => /wikimedia/.test(r.name) && r.responseStatus >= 400).length);
  console.log(`    wikimediaErrors=${failed}`);
  console.log(`    resources=${res.length} totalTransferKB=${res.reduce((n, r) => n + r[1], 0)}`);
  await page.close();
}
await browser.close();
