// Cultural-heritage images (たか 2026-12-01: 数字は網羅的に、画像やアニメーションは可能な範囲で).
// Objects that museums, libraries and archives let anyone reuse (public domain, CC0, CC BY,
// CC BY-SA), found by the words peace / love. Only a list is kept, as one file in Storage
// (bucket "images", heritage/latest.json.gz): title, year, thumbnail URL, link and credit.
// The database is not used, so this costs none of the 500 MB. Thumbnails are shown from the
// holder's own server with the credit, never copied. Totals are counted in counts:daily.
import zlib from "node:zlib";
import { db, getJSON, sleep } from "../lib.mjs";

const BUCKET = "images";
const PER_QUERY = Number(process.env.HERITAGE_PER_QUERY ?? 3000);

// Europeana: reusability=open = PD, CC0, CC BY, CC BY-SA. Cursor paging.
async function europeana(word) {
  const out = [];
  let cursor = "*";
  while (cursor && out.length < PER_QUERY) {
    const j = await getJSON(`https://api.europeana.eu/record/v2/search.json?wskey=${process.env.EUROPEANA_KEY ?? "api2demo"}&query=${encodeURIComponent(word)}&reusability=open&media=true&thumbnail=true&type=IMAGE&rows=100&profile=standard&cursor=${encodeURIComponent(cursor)}`);
    for (const it of j.items ?? []) {
      const thumb = it.edmPreview?.[0];
      if (!thumb) continue;
      out.push({ s: "europeana", w: word, t: it.title?.[0] ?? "", y: it.year?.[0] ?? null, img: thumb, url: (it.guid ?? "").split("?")[0], by: it.dataProvider?.[0] ?? "", lic: it.rights?.[0] ?? "" });
    }
    cursor = j.nextCursor;
    await sleep(300);
  }
  return out;
}

// Japan Search: f-rights=com = reuse allowed including commercial use; f-contents=thumb = has an image.
async function japansearch(word) {
  const out = [];
  for (let from = 0; out.length < PER_QUERY; from += 100) {
    const j = await getJSON(`https://jpsearch.go.jp/api/item/search/jps-cross?keyword=${encodeURIComponent(word)}&f-rights=com&f-contents=thumb&size=100&from=${from}`);
    const list = j.list ?? [];
    for (const it of list) {
      const c = it.common ?? {};
      const thumb = c.thumbnailUrl?.[0];
      if (!thumb || !/^https:/.test(thumb)) continue; // http images would be blocked on the https site
      out.push({ s: "japansearch", w: word, t: c.title ?? "", y: c.temporal?.[0] ?? null, img: thumb, url: c.linkUrl ?? `https://jpsearch.go.jp/item/${it.id}`, by: c.provider ?? c.ownerOrg ?? "", lic: c.contentsRightsType ?? "" });
    }
    if (list.length < 100) break;
    await sleep(300);
  }
  return out;
}

export async function crawl(run) {
  const items = [];
  const counts = {};
  for (const [src, fn, words] of [["europeana", europeana, ["peace", "love"]], ["japansearch", japansearch, ["平和", "愛", "peace", "love"]]]) {
    for (const w of words) {
      try {
        const got = await fn(w);
        counts[`${src}:${w}`] = got.length;
        items.push(...got);
        console.log(`heritage ${src} ${w}: ${got.length}`);
      } catch (e) { console.warn(`skip heritage ${src} ${w}: ${e.message}`); }
    }
  }
  const seen = new Set();
  const uniq = items.filter((x) => !seen.has(x.img) && seen.add(x.img));
  run.fetched = items.length;
  if (uniq.length < 100) throw new Error(`only ${uniq.length} images; the previous file is kept`);
  const data = { at: new Date().toISOString(), counts, items: uniq };
  const body = zlib.gzipSync(JSON.stringify(data), { level: 9 });
  const { error: be } = await db.storage.createBucket(BUCKET, { public: true });
  if (be && !/exist/i.test(be.message)) throw be;
  const { error } = await db.storage.from(BUCKET).upload("heritage/latest.json.gz", body, { contentType: "application/gzip", upsert: true, cacheControl: "3600" });
  if (error) throw error;
  run.inserted = uniq.length;
  console.log(`stored ${BUCKET}/heritage/latest.json.gz ${uniq.length} images ${(body.length / 1024).toFixed(0)} KB`);
}
