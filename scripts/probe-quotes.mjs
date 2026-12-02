import { chromium } from "playwright";
const base = "https://lovepeace.hinoharahiro.com";
for (const u of ["/api/portal/quotes?lang=ja", "/api/portal/quotes?lang=en"]) {
  for (let k = 0; k < 2; k++) { const t = Date.now(); try { const r = await fetch(base + u, { signal: AbortSignal.timeout(120000) }); const b = await r.text(); console.log(`${u}: ${r.status} ${Date.now() - t}ms ${b.length}B cache=${r.headers.get("x-vercel-cache")} ${b.slice(0, 120)}`); } catch (e) { console.log(`${u}: ERR ${Date.now() - t}ms ${e.message}`); } }
}
const b = await chromium.launch();
for (const path of ["/words", "/"]) {
  const p = await b.newPage({ locale: "ja-JP", viewport: { width: 1440, height: 900 } });
  const log = [];
  p.on("response", (r) => { if (r.url().includes("/api/portal/quotes")) log.push(`quotes ${r.status()} ${r.url().split("?")[1]}`); });
  p.on("requestfailed", (r) => { if (r.url().includes("/api/")) log.push(`failed ${r.url().split(".com")[1]} ${r.failure()?.errorText}`); });
  p.on("pageerror", (e) => log.push("pageerror " + e.message.slice(0, 150)));
  await p.goto(base + path, { waitUntil: "load" });
  for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 800); await p.waitForTimeout(200); }
  await p.waitForTimeout(30000);
  const st = await p.evaluate(() => [...document.querySelectorAll("section")].filter((s) => /quo|qall/.test(s.id)).map((s) => `${s.id} hidden=${s.hidden} h=${s.offsetHeight} cls=${s.className}`));
  console.log(path, JSON.stringify(st)); for (const l of log) console.log("  " + l);
  await p.close();
}
await b.close();
