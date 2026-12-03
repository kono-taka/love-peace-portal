// After each deploy: open the top page and a few pages in WebKit (Safari) and Chromium, hover the
// trace field, scroll to the end. Exits 1 when a page crashes or does not load, so the run fails.
import { webkit, chromium } from "playwright";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
let bad = 0;
for (const [bn, bt] of [["webkit", webkit], ["chromium", chromium]]) {
  const b = await bt.launch();
  for (const path of ["/", "/art", "/images", "/dictionary", "/places"]) {
    const p = await b.newPage({ locale: "ja-JP", viewport: { width: 1440, height: 1000 } });
    let crashed = false;
    p.on("crash", () => { crashed = true; });
    const errs = [];
    p.on("pageerror", (e) => errs.push(e.message));
    let out = "";
    const guard = setTimeout(() => { console.log(`${bn} ${path}: TIMEOUT ${out}`); process.exit(1); }, 120000);
    try {
      const t = Date.now();
      const r = await p.goto(base + path, { waitUntil: "load", timeout: 60000 });
      out = `${r?.status()} load ${Date.now() - t}ms`;
      await p.waitForTimeout(path === "/dictionary" ? 15000 : 5000);
      const mb = await p.evaluate(() => { const e = document.getElementById("mass"); if (!e || !e.offsetHeight) return null; e.scrollIntoView(); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      if (mb) { await p.waitForTimeout(5000); for (let k = 0; k < 20; k++) { await p.mouse.move(mb.x + mb.w * (0.2 + 0.03 * k), mb.y + Math.min(mb.h, 600) * 0.5); await p.waitForTimeout(50); } out += " hovered"; }
      for (let y = 0; y < 30000; y += 1000) { await p.mouse.wheel(0, 1000); await p.waitForTimeout(80); }
      await p.waitForTimeout(1500);
      out += ` scrolled h=${await p.evaluate(() => document.body.scrollHeight)}`;
    } catch (e) { out += ` FAIL ${e.message.split("\n")[0]}`; bad++; }
    clearTimeout(guard);
    if (crashed) bad++;
    console.log(`${bn} ${path}: ${crashed ? "CRASH " : ""}${out} errors=${[...new Set(errs)].filter((m) => !/ResizeObserver loop/.test(m)).join(" | ").slice(0, 200) || "none"}`);
    await p.close().catch(() => {});
  }
  await b.close().catch(() => {});
}
// iPhone width in WebKit (Safari): the top page loads and scrolls to the end without a crash.
{
  const { devices } = await import("playwright");
  const b = await webkit.launch();
  const ctx = await b.newContext({ ...devices["iPhone 13"], locale: "ja-JP" });
  const p = await ctx.newPage();
  let crashed = false;
  p.on("crash", () => { crashed = true; });
  for (const path of ["/", "/images", "/dictionary", "/places"]) {
  let out = "";
  crashed = false;
  try {
    const r = await p.goto(base + path, { waitUntil: "load", timeout: 60000 });
    out = `${r?.status()}`;
    await p.waitForTimeout(4000);
    for (let y = 0; y < 30000; y += 700) { await p.evaluate((d) => window.scrollBy(0, d), 700); await p.waitForTimeout(80); }
    await p.waitForTimeout(1500);
    const cnt = await p.evaluate(() => { const e = document.querySelector(".cnt"); if (!e) return null; const s = getComputedStyle(e); return { gap: s.gap, pad: s.padding }; });
    out += ` scrolled h=${await p.evaluate(() => document.body.scrollHeight)} .cnt=${JSON.stringify(cnt)}`;
    // Section headings drawn by dots (SHDOTS): after the dots land, the real text and line are shown and the canvas is gone.
    await p.waitForTimeout(3000);
    const sh = await p.evaluate(() => { const hs = [...document.querySelectorAll(".sec .sh")].filter((e) => e.offsetHeight > 0); return { n: hs.length, hidden: hs.filter((e) => /\bsd-[tl]\b/.test(e.className) || getComputedStyle(e).opacity === "0").length, canvas: !!document.getElementById("lp-shdots") }; });
    out += ` headings=${sh.n} stillHidden=${sh.hidden} canvas=${sh.canvas}`;
    // Numbers that count up when their section comes into view must not stay at 0 (たか's iPhone 2026-12-02:
    // the 366 days section showed 0 / 0 and no dots). Also: does the days canvas hold any ink?
    if (path === "/") {
      // Every section must come in ('go') once it is on screen.
      // A fast scroll can pass a section while it is still empty; look at each one that has not come in yet.
      const preIds = () => p.evaluate(() => [...document.querySelectorAll("section.sec")].filter((e) => e.offsetHeight > 0 && /\bpre\b/.test(e.className) && !/\bgo\b/.test(e.className)).map((e) => e.id));
      for (const id of await preIds()) { await p.evaluate((i) => document.getElementById(i)?.scrollIntoView({ block: "start" }), id); await p.waitForTimeout(1500); }
      const preAtEnd = await preIds();
      // The days canvas is drawn while the section is on screen: bring it into view before reading its ink.
      await p.evaluate(() => document.getElementById("days")?.scrollIntoView({ block: "center" }));
      await p.waitForTimeout(4000);
      const nums = await p.evaluate(() => {
        const t = (s) => document.querySelector(s)?.textContent?.trim().slice(0, 20) ?? null;
        const cv = document.getElementById("dy-cv");
        let ink = null;
        try { if (cv && cv.width) { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) ink++; } } catch { ink = "?"; }
        const pre = [...document.querySelectorAll("section.sec")].filter((e) => e.offsetHeight > 0 && /\bpre\b/.test(e.className) && !/\bgo\b/.test(e.className)).map((e) => e.id);
        const len = (s) => document.querySelector(s)?.innerText?.trim().length ?? null;
        return { cTotal: t("#c-total"), colParts: len("#col-parts"), colFlow: len("#col-flow"), colNote: len("#col-note"), colN: [...document.querySelectorAll(".col-n")].map((e) => e.textContent.trim().slice(0, 16)), dyN: t("#dy-n"), dyAll: t("#dy-all"), dyH: t("#h-dy"), dyInk: ink, dyToday: document.querySelectorAll("#dy-ts li").length, pre };
      });
      nums.pre = preAtEnd;
      out += ` counts=${JSON.stringify(nums)}`;
      const river = await p.evaluate(async () => { try { const j = await (await fetch("/data/song-river.json", { cache: "no-store" })).json(); const ys = Object.values(j.years ?? {}); return { all: j.total?.all ?? null, fetched: j.fetched_at, years: ys.length, withTitles: ys.filter((y) => y?.titles?.length).length }; } catch (e) { return { error: String(e).slice(0, 80) }; } });
      out += ` songRiver=${JSON.stringify(river)}`;
      // The top shows only today's traces since 2026-12-02 (the 366-day band moved to /observances, so #dy-cv stays blank there).
      if (nums.dyN === "0" || nums.dyAll === "0" || nums.dyToday === 0 || nums.pre.length) { out += " STUCK"; bad++; }
    }
  } catch (e) { out += ` FAIL ${e.message.split("\n")[0]}`; bad++; }
  if (crashed) bad++;
  console.log(`webkit-iphone ${path}: ${crashed ? "CRASH " : ""}${out}`);
  }
  await b.close().catch(() => {});
}
// A slow list (30 s) at iPhone width on the top page, /images and /dictionary: the loading dots run the whole
// time and must not crash Safari (a crash was seen 2026-12-01 while the list was cold).
for (const path of ["/", "/images", "/dictionary"]) {
  const { devices } = await import("playwright");
  const b = await webkit.launch();
  const ctx = await b.newContext({ ...devices["iPhone 13"], locale: "ja-JP" });
  const p = await ctx.newPage();
  let crashed = false;
  p.on("crash", () => { crashed = true; });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.route("**/api/portal/list**", async (r) => { await new Promise((ok) => setTimeout(ok, 30000)); await r.continue().catch(() => {}); });
  let out = "";
  try {
    await p.goto(base + path, { waitUntil: "load", timeout: 60000 });
    for (let s = 0; s < 4; s++) { await p.waitForTimeout(10000); out += ` +${(s + 1) * 10}s nodes=${await p.evaluate(() => document.getElementsByTagName("*").length)} boot=${await p.evaluate(() => !!document.getElementById("lp-boot"))}`; }
    out += ` h=${await p.evaluate(() => document.body.scrollHeight)}`;
  } catch (e) { out += ` FAIL ${e.message.split("\n")[0]}`; bad++; }
  if (crashed) bad++;
  console.log(`webkit-iphone ${path} slow list: ${crashed ? "CRASH " : ""}${out} errors=${[...new Set(errs)].join(" | ").slice(0, 200) || "none"}`);
  await b.close().catch(() => {});
}
process.exit(bad ? 1 : 0);
