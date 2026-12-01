// Which deploy of the live page makes WebKit crash? Serves public/live/index.html from each
// given commit at the production URL (API calls still go to production) and loads it at 1440px.
//   node scripts/bisect-webkit.mjs <sha> <sha> …
import { webkit } from "playwright";
import { execFileSync } from "node:child_process";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
for (const sha of process.argv.slice(2)) {
  const html = sha.endsWith(".html") ? (await import("node:fs")).readFileSync(sha, "utf8") : execFileSync("git", ["show", `${sha}:public/live/index.html`], { maxBuffer: 64e6 }).toString();
  const b = await webkit.launch();
  const p = await b.newPage({ locale: "ja-JP", viewport: { width: 1440, height: 1000 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  let crashed = false;
  p.on("crash", () => { crashed = true; });
  await p.route(base + "/", (r) => r.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html }));
  const t = Date.now();
  let out = "";
  const guard = setTimeout(() => { console.log(`${sha}: TIMEOUT (crashed=${crashed}) ${out}`); process.exit(2); }, 150000);
  try {
    await p.goto(base + "/", { waitUntil: "load", timeout: 90000 });
    out = `load ${Date.now() - t}ms`;
    for (let i = 0; i < 4; i++) {
      await p.waitForTimeout(2000);
      const st = await p.evaluate(() => ({ h: document.body.scrollHeight, mem: performance.memory?.usedJSHeapSize ?? null }));
      out += ` | +${(i + 1) * 2}s h=${st.h}`;
    }
    // Move the mouse over the trace field (the fisheye lens) once every dot has landed.
    const mb = await p.evaluate(() => { const e = document.getElementById("mass"); if (!e) return null; e.scrollIntoView(); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    if (mb) { await p.waitForTimeout(6000); for (let k = 0; k < 30; k++) { await p.mouse.move(mb.x + mb.w * (0.2 + 0.02 * k), mb.y + Math.min(mb.h, 600) * 0.5); await p.waitForTimeout(50); } await p.waitForTimeout(1000); out += " | hovered ok"; }
    for (let y = 0; y < 20000; y += 800) { await p.mouse.wheel(0, 800); await p.waitForTimeout(100); }
    await p.waitForTimeout(2000);
    out += " | scrolled ok";
  } catch (e) { out += ` | FAIL ${e.message.split("\n")[0]}`; }
  clearTimeout(guard);
  console.log(`${sha}: ${crashed ? "CRASH " : ""}${out} errors=${[...new Set(errs)].join(" | ").slice(0, 200) || "none"}`);
  await b.close().catch(() => {});
}
