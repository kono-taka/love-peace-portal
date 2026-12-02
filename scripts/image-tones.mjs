// The images page's list and the tone of every image on it (たか 2026-12-02: 全件の粒のモザイク → 寄ると画像).
// The page first shows all ~12,000 images as dots; each dot is drawn in the grey of its image,
// so the mosaic is made of the images themselves. This job first writes the list of database images to Storage (images/commons/latest.json.gz,
// served by /api/portal/images), then fetches each image once (small size),
// reduces it to one pixel of grey with ImageMagick, and keeps the result in Storage
// (bucket "images", tones.json): {at, n, t: {key: 0–255}, f: {key: failures}}.
// key = FNV-1a 32-bit of the image URL as the site's APIs give it, in base 36 (same function on the page).
// Only new images are fetched on each run; images that left the collection are dropped.
import { execFile } from "node:child_process";
import { gzipSync, gunzipSync } from "node:zlib";
import { db, UA, sleep } from "../crawler/lib.mjs";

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

// 1. The list of Commons and other database images for the images page, written to Storage
//    (images/commons/latest.json.gz) in the shape /api/portal/images returns; the API serves this
//    file, because reading it from the database inside a request took over a minute (2026-12-02).
const THUMB = 500;
function commonsThumb(url, width) { // same as src/lib/entry-row.ts
  const t = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/)\d+px-([^/?]+)/);
  if (t) return `${t[1]}${THUMB}px-${t[2]}`;
  const o = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w\/\w\w)\/([^/?]+)/);
  if (o && (width ?? 0) > THUMB && !/\.svg$/i.test(o[2])) {
    const name = o[2], tif = /\.(tiff?|pdf|djvu)$/i.test(name) ? ".jpg" : "";
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${o[1]}/${name}/${THUMB}px-${name}${tif}`;
  }
  return url;
}
async function read(q, tries = 5) {
  for (let i = 0; ; i++) {
    const { data, error } = await q();
    if (!error) return data ?? [];
    if (i >= tries - 1) throw error;
    console.log("retry", error.message); await sleep(2000 * (i + 1));
  }
}
async function buildList() {
  const assets = [];
  for (let after = "00000000-0000-0000-0000-000000000000"; ;) {
    // Walk the primary key in plain pages and filter here: a filtered, ordered query has to skip the many
    // og:image rows inside the database and ran past the 100 s gateway limit (522) on 2026-12-02.
    const rs = await read(() => db.from("assets").select("id, entry_id, file_url, original_url, license, author, width, height, kind")
      .gt("id", after).order("id").limit(1000));
    for (const a of rs) if (a.kind === "image" && a.license !== "og:image" && a.file_url) { delete a.kind; assets.push(a); }
    if (rs.length < 1000) break;
    after = rs[rs.length - 1].id;
  }
  const ids = [...new Set(assets.map((a) => a.entry_id))], year = new Map(), title = new Map();
  for (let i = 0; i < ids.length; i += 200) {
    const part = ids.slice(i, i + 200);
    for (const e of await read(() => db.from("entries").select("id, year_start").in("id", part))) year.set(e.id, e.year_start);
    for (const t of await read(() => db.from("entry_texts").select("entry_id, lang, title").in("entry_id", part).in("lang", ["ja", "en"]))) title.set(t.entry_id + t.lang, t.title);
  }
  const seen = new Set(), items = [];
  for (const a of assets) {
    if (!a.file_url || seen.has(a.file_url) || !a.width || !a.height) continue;
    seen.add(a.file_url);
    items.push([commonsThumb(a.file_url, a.width), +(a.height / a.width).toFixed(3), year.get(a.entry_id) ?? null, title.get(a.entry_id + "ja") ?? null, title.get(a.entry_id + "en") ?? null, a.original_url, a.author ?? "", a.license]);
  }
  const body = gzipSync(JSON.stringify({ at: new Date().toISOString(), total: items.length, items }));
  const { error } = await db.storage.from(BUCKET).upload("commons/latest.json.gz", body, { upsert: true, contentType: "application/gzip", cacheControl: "3600" });
  if (error) throw error;
  console.log(`list: ${assets.length} assets, ${items.length} images`);
  return items;
}
async function heritage() {
  const { data } = await db.storage.from(BUCKET).download("heritage/latest.json.gz");
  if (!data) return [];
  const buf = Buffer.from(await data.arrayBuffer());
  try { return JSON.parse((buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf) : buf).toString("utf8")).items ?? []; } catch { return []; }
}

// 2. The grey of each image.
if (process.env.PROBE) {
  for (const [name, q] of [["entries 1", () => db.from("entries").select("id").limit(1)], ["assets 1", () => db.from("assets").select("id").limit(1)], ["assets 1000", () => db.from("assets").select("id, kind, license").order("id").limit(1000)]]) {
    const t = Date.now(); const { data, error } = await q(); console.log(`probe ${name}: ${Date.now() - t}ms rows=${data?.length ?? 0} ${error ? String(error.message).slice(0, 80) : "ok"}`);
  }
  process.exit(0);
}
const [im, he] = await Promise.all([buildList(), heritage()]);
const urls = [...new Set([...im.map((x) => x[0]), ...he.map((x) => x.img)].filter(Boolean))];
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
