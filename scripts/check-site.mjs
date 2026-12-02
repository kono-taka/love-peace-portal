// Whole-site sweep (run by hand from check-live with sweep=true): every page of the site in
// Chromium, WebKit (Safari) and an iPhone-sized WebKit, plus the APIs and the links on the pages.
// Prints one line per page and browser; never changes anything on the site.
//   * status, load time, crashes, script errors, failed requests to the site itself
//   * visible sections, height, DOM size, JS heap (Chromium)
//   * in every language but Japanese: Japanese kana left visible in the page's own words
//   * every link to the site itself, and the links in the page's own frame (header, footer)
import { chromium, webkit, devices } from "playwright";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const host = new URL(base).host;
const PAGES = ["/", "/research", "/history", "/thought", "/people", "/music", "/art", "/places", "/organizations", "/treaties",
  "/observances", "/words", "/symbols", "/education", "/sports", "/law", "/everyday", "/surveys", "/observation",
  "/chronology", "/dictionary", "/images", "/web", "/names", "/removal/", "/prototype/"];
// SWEEP_PATHS=/research,/research … : only these pages (repeat one to see whether a failure comes back).
if (process.env.SWEEP_PATHS) PAGES.splice(0, PAGES.length, ...process.env.SWEEP_PATHS.split(","));
const LANGS = ["ja", "en", "zh", "ko", "es", "fr", "pt", "ar"];
const only = (process.env.SWEEP_ONLY ?? "").split(",").filter(Boolean);
const links = new Map(); // href → first page it was seen on

async function visit(b, ctxOpts, path, lang, { scroll = true, wait = Number(process.env.SWEEP_WAIT) || 4000 } = {}) {
  const ctx = await b.newContext({ locale: "ja-JP", ...ctxOpts });
  await ctx.addInitScript((l) => { try { localStorage.setItem("lp-lang", l); } catch {} }, lang);
  const p = await ctx.newPage();
  const errs = [], bad = [];
  let crashed = false;
  p.on("crash", () => { crashed = true; });
  p.on("pageerror", (e) => errs.push(e.message.split("\n")[0]));
  p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text().slice(0, 160)); });
  p.on("response", (r) => { const u = new URL(r.url()); if (u.host === host && r.status() >= 400) bad.push(`${r.status()} ${u.pathname}${u.search}`.slice(0, 160)); });
  p.on("requestfailed", (r) => { const u = new URL(r.url()); if (u.host === host) bad.push(`failed ${u.pathname}${u.search} ${r.failure()?.errorText ?? ""}`.slice(0, 160)); });
  let out = "";
  const t = Date.now();
  try {
    const r = await p.goto(base + path, { waitUntil: "load", timeout: 90000 });
    out = `${r?.status()} load=${Date.now() - t}ms`;
    await p.waitForTimeout(wait);
    if (scroll) {
      for (let i = 0; i < 60; i++) {
        const end = await p.evaluate(() => { window.scrollBy(0, innerHeight * 0.8); return innerHeight + scrollY >= document.documentElement.scrollHeight - 2; });
        await p.waitForTimeout(150);
        if (end) break;
      }
      await p.waitForTimeout(2500);
    }
    const st = await p.evaluate((lang) => {
      const vis = (e) => !e.hidden && e.offsetHeight > 0 && getComputedStyle(e).visibility !== "hidden";
      // Japanese kana in the page's own words (data titles fall back to English outside ja).
      let kana = [];
      if (lang !== "ja" && lang !== "zh") {
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) {
          const el = n.parentElement;
          if (!el || !vis(el) || el.closest("script,style,[lang=ja],.lp-names,#names")) continue;
          if (/[ぁ-ヿ]/.test(n.data)) kana.push(n.data.trim().slice(0, 40));
          if (kana.length > 8) break;
        }
      }
      return {
        lang: document.documentElement.lang,
        h: document.documentElement.scrollHeight,
        nodes: document.getElementsByTagName("*").length,
        heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null,
        secs: [...document.querySelectorAll("section[id]")].filter(vis).map((e) => e.id),
        h1: (document.querySelector("h1,h2")?.innerText || "").slice(0, 30),
        kana: [...new Set(kana)],
        hrefs: [...document.querySelectorAll("a[href]")].map((a) => ({ h: a.href, frame: !!a.closest("header,footer,nav,#gn,#gn-panel,.foot,[class*=foot]") })),
      };
    }, lang);
    for (const { h, frame } of st.hrefs) {
      if (!/^https?:/.test(h)) continue;
      const u = new URL(h);
      if ((u.host === host || frame) && !links.has(u.href.replace(/#.*/, ""))) links.set(u.href.replace(/#.*/, ""), path);
    }
    out += ` lang=${st.lang} h=${st.h} nodes=${st.nodes}${st.heap !== null ? ` heap=${st.heap}MB` : ""} h1=${JSON.stringify(st.h1)}\n    sections: ${st.secs.join(" ") || "(none)"}`;
    if (st.lang !== lang) out += `\n    LANG MISMATCH wanted ${lang}`;
    if (st.kana.length) out += `\n    KANA in ${lang}: ${st.kana.join(" | ")}`;
  } catch (e) { out += ` FAIL ${e.message.split("\n")[0]}`; }
  const ue = [...new Set(errs)].filter((m) => !/ResizeObserver loop/.test(m));
  if (crashed) out = "CRASH " + out;
  if (ue.length) out += `\n    errors: ${ue.join(" | ").slice(0, 600)}`;
  if (bad.length) out += `\n    bad requests: ${[...new Set(bad)].join(" | ").slice(0, 600)}`;
  await ctx.close().catch(() => {});
  return out;
}

const runs = [
  ["chromium", chromium, { viewport: { width: 1440, height: 900 } }, LANGS.slice(0, 2)],
  ["webkit", webkit, { viewport: { width: 1440, height: 900 } }, ["ja"]],
  ["iphone", webkit, { ...devices["iPhone 13"] }, ["ja"]],
];
for (const [name, bt, opts, langs] of runs) {
  if (only.length && !only.includes(name)) continue;
  const b = await bt.launch();
  for (const lang of langs) for (const path of PAGES) {
    console.log(`${name} ${lang} ${path}: ${await visit(b, opts, path, lang)}`);
  }
  await b.close();
}
// Every other language: the top page and a few others, Chromium, no scrolling past the first screens.
if (!only.length || only.includes("langs")) {
  const b = await chromium.launch();
  for (const lang of LANGS.slice(2)) for (const path of ["/", "/music", "/treaties", "/chronology", "/dictionary", "/places", "/names"]) {
    console.log(`langs ${lang} ${path}: ${await visit(b, { viewport: { width: 1440, height: 900 } }, path, lang)}`);
  }
  await b.close();
}

// Links: every link to the site itself and the links in the page frame.
if (!only.length || only.includes("links")) {
  console.log(`\nlinks: ${links.size}`);
  const res = await Promise.all([...links].map(async ([u, from]) => {
    try {
      let r = await fetch(u, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(30000) });
      if (r.status === 405 || r.status === 403) r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(30000) });
      return [r.status, u, from];
    } catch (e) { return [String(e.cause?.code ?? e.name), u, from]; }
  }));
  for (const [s, u, from] of res) if (s !== 200) console.log(`  ${s} ${u} (on ${from})`);
  console.log(`  ok ${res.filter((r) => r[0] === 200).length}`);
}

// APIs: time of a first and a second request (the second should come from the CDN).
if (!only.length || only.includes("api")) {
  const apis = ["/api/portal/data.js", "/api/portal/geo", "/api/portal/geo?names=1", "/api/portal/images", "/api/portal/names", "/api/portal/quotes?lang=ja",
    "/api/portal/days", "/api/portal/days?md=12-01&lang=ja", "/api/portal/titles?cat=all&dated=1&lang=ja", "/api/portal/titles?cat=treaty&lang=en",
    "/api/portal/list?sort=name&lang=ja", "/api/portal/list?cat=music&sort=year&lang=ja", "/api/portal/list?q=peace&lang=en", "/api/portal/list?cat=_&lang=ja",
    "/api/portal/at?y=1945&k=0", "/api/portal/at?y=%3F&k=0", "/api/portal/headlines", "/api/portal/heritage"];
  console.log("\napis:");
  for (const a of apis) {
    const t = [];
    let st = 0, size = 0, cache = "";
    for (let i = 0; i < 2; i++) {
      const s = Date.now();
      try { const r = await fetch(base + a, { signal: AbortSignal.timeout(120000) }); st = r.status; const b = await r.text(); size = Buffer.byteLength(b); cache = r.headers.get("x-vercel-cache") ?? ""; if (st !== 200) cache += " " + b.slice(0, 200); } catch (e) { st = e.name; }
      t.push(Date.now() - s);
    }
    console.log(`  ${st} ${a} ${t.join("/")}ms ${Math.round(size / 1024)}KB ${cache}`);
  }
}
