// Each page of the site (the same live design, picking its sections by path): status, visible sections, errors.
import { chromium } from "playwright";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const paths = ["/", "/music", "/art", "/people", "/treaties", "/chronology", "/images", "/web", "/names", "/dictionary"];
const b = await chromium.launch();
for (const path of paths) {
  const p = await b.newPage({ locale: "ja-JP", viewport: { width: 1280, height: 900 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  let status = "?";
  try {
    const r = await p.goto(base + path, { waitUntil: "load", timeout: 60000 });
    status = r?.status();
    for (let i = 0; i < 25; i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(120); }
    await p.waitForTimeout(path === "/dictionary" ? 10000 : 4000);
    const st = await p.evaluate(() => ({
      title: document.title,
      h: document.body.scrollHeight,
      secs: [...document.querySelectorAll("section[id]")].filter((e) => !e.hidden && e.offsetHeight > 0).map((e) => e.id),
      h2: [...document.querySelectorAll("h1, h2")].filter((e) => e.offsetHeight > 0).slice(0, 3).map((e) => e.innerText.slice(0, 30)),
      pa: document.querySelectorAll("[class^=pa-], [class*=' pa-']").length,
    }));
    console.log(`${path} → ${status} h=${st.h} pa=${st.pa} title=${JSON.stringify(st.title)} h2=${JSON.stringify(st.h2)}\n  sections: ${st.secs.join(" ")}`);
  } catch (e) { console.log(`${path} → ${status} FAIL ${e.message.split("\n")[0]}`); }
  console.log(`  errors: ${errs.length ? [...new Set(errs)].join(" | ").slice(0, 300) : "none"}`);
  await p.close();
}
await b.close();
