// Sends one test removal request through the live form endpoint (run by hand from check-live).
const base = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const page = await fetch(`${base}/removal`, { redirect: "follow" });
console.log(`/removal → ${page.status} ${(await page.text()).match(/<title>([^<]*)/)?.[1] ?? ""}`);
const bad = await fetch(`${base}/api/removal`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ page_url: "x", email: "x" }) });
console.log(`invalid → ${bad.status} ${await bad.text()}`);
const ok = await fetch(`${base}/api/removal`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ page_url: `${base}/?removal-test=${new Date().toISOString().slice(0, 10)}`, email: "test@example.com", role: "other", name: "動作確認", message: "本番の動作確認のための送信です。対応は不要です。", lang: "ja" }),
});
console.log(`test request → ${ok.status} ${await ok.text()}`);
