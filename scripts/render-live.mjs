// Renders the production top page in headless Chromium and prints visible notes that
// mention record or line counts, plus page errors. Used from CI (check-live.yml).
import { chromium } from "playwright";
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const browser = await chromium.launch();
for (const locale of ["ja-JP", "en-US"]) {
  const page = await browser.newPage({ locale, viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(4000);
  const notes = await page.evaluate(() =>
    [...document.querySelectorAll("figcaption, p, small, .note, [class*=cap], [class*=note]")]
      .map((e) => e.innerText.trim()).filter((t) => /\d[\d,]{2,}/.test(t) && t.length < 400));
  console.log(`--- ${locale}`);
  const uniq = [...new Set(notes)];
  for (const t of uniq.slice(0, 3)) console.log("  " + t.replace(/\s+/g, " "));
  const net = uniq.filter((t) => /無作為|random|線|lines?\b|links?\b/i.test(t));
  for (const t of net) console.log("  NET: " + t.replace(/\s+/g, " "));
  console.log(`  errors: ${errors.length ? errors.join(" | ") : "none"}`);
}
await browser.close();
