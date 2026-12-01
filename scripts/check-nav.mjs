// Top nav check: PC language popup + section links, phone menu panel + language switch.
import { chromium, webkit, devices } from "playwright";
import fs from "node:fs";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
fs.mkdirSync("shots", { recursive: true });
const vis = (p, s) => p.evaluate((s) => { const e = document.querySelector(s); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; }, s);
const state = (p) => p.evaluate(() => ({ lang: document.documentElement.lang, y: scrollY | 0, h: (document.querySelector("h2")?.innerText || "").slice(0, 30), links: document.querySelectorAll("#gn-links a").length, panelLinks: document.querySelectorAll("#gn-panel a").length, panelLangs: document.querySelectorAll("#gn-panel button").length }));
async function run(name, bt, ctxOpts, phone) {
  const b = await bt.launch();
  const ctx = await b.newContext({ locale: "ja-JP", ...ctxOpts });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(base + "/", { waitUntil: "load", timeout: 90000 });
  await p.waitForTimeout(3000);
  const out = [`--- ${name}`, `start ${JSON.stringify(await state(p))} gn=${await vis(p, "#gn")} menuBtn=${await vis(p, "#gn-mb")} langBtn=${await vis(p, "#gn-lb")}`];
  try {
    if (!phone) {
      await p.click("#gn-lb");
      await p.waitForTimeout(300);
      out.push(`lang popup open=${await vis(p, "#gn-pop")} buttons=${(await p.$$("#gn-pop .langbar button")).length}`);
      await p.click('#gn-pop .langbar button:has-text("English")');
      await p.waitForTimeout(800);
      out.push(`after English ${JSON.stringify(await state(p))} popup open=${await vis(p, "#gn-pop")}`);
      const links = await p.$$("#gn-links a:visible"); out.push(`visible links=${links.length} ${(await Promise.all(links.map((a) => a.getAttribute("href")))).join(" ")}`);
      const l = links[Math.min(3, links.length - 1)];
      if (l) { const href = await l.getAttribute("href"); await l.click(); await p.waitForTimeout(1500); out.push(`clicked ${href} -> ${JSON.stringify(await state(p))}`); }
    } else {
      await p.click("#gn-mb");
      await p.waitForTimeout(400);
      out.push(`panel open=${await vis(p, "#gn-panel")} ${JSON.stringify(await state(p))}`);
      await p.screenshot({ path: `shots/nav-${name}-panel.png` });
      const en = await p.$('#gn-panel button:has-text("English")');
      if (en) { await en.click(); await p.waitForTimeout(800); out.push(`after English ${JSON.stringify(await state(p))} panel open=${await vis(p, "#gn-panel")}`); }
      if (!(await vis(p, "#gn-panel"))) { await p.click("#gn-mb"); await p.waitForTimeout(400); }
      const links = await p.$$("#gn-panel a:visible"); out.push(`visible links=${links.length}`);
      const l = links[Math.min(3, links.length - 1)];
      if (l) { const href = await l.getAttribute("href"); await l.click(); await p.waitForTimeout(1500); out.push(`clicked ${href} -> ${JSON.stringify(await state(p))} panel open=${await vis(p, "#gn-panel")}`); }
    }
  } catch (e) { out.push("FAIL " + e.message.split("\n")[0]); }
  await p.screenshot({ path: `shots/nav-${name}.png` });
  out.push(`errors: ${errs.length ? [...new Set(errs)].join(" | ").slice(0, 300) : "none"}`);
  console.log(out.join("\n  "));
  await b.close();
}
await run("pc-chromium", chromium, { viewport: { width: 1440, height: 900 } }, false);
await run("pc-webkit", webkit, { viewport: { width: 1440, height: 900 } }, false);
await run("pc-narrow", chromium, { viewport: { width: 900, height: 800 } }, true);
await run("iphone", webkit, devices["iPhone 13"], true);
