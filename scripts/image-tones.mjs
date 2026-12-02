// Tone of every image on the images page (たか 2026-12-02: 全件の粒のモザイク → 寄ると画像).
// The page first shows all ~12,000 images as dots; each dot is drawn in the grey of its image,
// so the mosaic is made of the images themselves. This job fetches each image once (small size),
// reduces it to one pixel of grey with ImageMagick, and keeps the result in Storage
// (bucket "images", tones.json): {at, n, t: {key: 0–255}, f: {key: failures}}.
// key = FNV-1a 32-bit of the image URL as the site's APIs give it, in base 36 (same function on the page).
// Only new images are fetched on each run; images that left the collection are dropped.
import { execFile } from "node:child_process";
import { db, UA, sleep } from "../crawler/lib.mjs";

const SITE = process.env.SITE_URL ?? "https://lovepeace.hinoharahiro.com";
const BUCKET = "images", FILE = "tones.json";
const MINUTES = Number(process.env.TONES_MINUTES || 100), LIMIT = Number(process.env.TONES_LIMIT || 1e9);
const CONC = 6, deadline = Date.now() + MINUTES * 60000;

export function toneKey(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
// Commons thumbnails come at 500 px; 250 px is another standard width and is enough for one pixel.
const small = (u) => u.replace(/(upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/)500px-/, "$1250px-");

function grey(buf) {
  return new Promise((ok) => {
    const p = execFile("convert", ["-[0]", "-resize", "1x1!", "-colorspace", "Gray", "-format", "%[fx:round(255*p{0,0}.r)]", "info:"], { timeout: 20000 }, (e, out) => {
      const v = Number(String(out).trim());
      ok(!e && Number.isFinite(v) ? v : null);
    });
    p.stdin.on("error", () => {});
    p.stdin.end(buf);
  });
}
async function tone(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(small(url), { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
      if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
      if (!r.ok) return null;
      return await grey(Buffer.from(await r.arrayBuffer()));
    } catch { await sleep(2000); }
  }
  return null;
}
async function api(path) {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(SITE + path, { signal: AbortSignal.timeout(120000) }); if (r.ok) return await r.json(); } catch {}
    await sleep(10000);
  }
  throw new Error("could not read " + path);
}

const [im, he] = await Promise.all([api("/api/portal/images"), api("/api/portal/heritage")]);
const urls = [...new Set([...(im.items ?? []).map((x) => x[0]), ...(he.items ?? []).map((x) => x.img)].filter(Boolean))];
let out = { t: {}, f: {} };
{ const { data } = await db.storage.from(BUCKET).download(FILE); if (data) try { out = JSON.parse(await data.text()); } catch {} }
const keep = new Set(urls.map(toneKey));
for (const m of [out.t, out.f]) for (const k of Object.keys(m)) if (!keep.has(k)) delete m[k];
const todo = urls.filter((u) => { const k = toneKey(u); return out.t[k] == null && (out.f[k] ?? 0) < 3; }).slice(0, LIMIT);
console.log(`images ${urls.length}, with tone ${Object.keys(out.t).length}, to do ${todo.length}`);

const save = async () => {
  out.at = new Date().toISOString(); out.n = Object.keys(out.t).length;
  const { error } = await db.storage.from(BUCKET).upload(FILE, JSON.stringify(out), { upsert: true, contentType: "application/json", cacheControl: "3600" });
  if (error) console.log("save failed", error.message);
};
let done = 0, next = 0;
await Promise.all([...Array(CONC)].map(async () => {
  while (next < todo.length && Date.now() < deadline) {
    const u = todo[next++], k = toneKey(u), v = await tone(u);
    if (v == null) out.f[k] = (out.f[k] ?? 0) + 1; else { out.t[k] = v; delete out.f[k]; }
    if (++done % 500 === 0) { console.log(done); await save(); }
  }
}));
await save();
console.log(`done ${done}, with tone ${out.n}`);
