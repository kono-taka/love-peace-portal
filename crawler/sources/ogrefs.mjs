// Link-preview images (og:image) in bulk, for the 「ページの画像」 waterfall.
// たか 2026-11-30: OGP画像がガーーーっと大量に見られるように / Wikipedia参照先とニュースを加えてよい.
//
// Nothing goes into the database (Supabase Free is near its limit). The list of image URLs
// is kept as JSON files in a public Storage bucket "ogp"; images themselves are never copied,
// the browser loads each one from its own site, always with the page it came from.
//
// Where the pages come from:
//   * site: the official websites already checked by web:og-image (assets, licence og:image);
//   * ref:  web pages cited by the record's Wikipedia article (en, ja), via prop=extlinks;
//   * news: news articles of the last day whose headline names peace or love (GDELT DOC API).
// robots.txt and noindex are respected (readOg/parseRobots from ogimage.mjs). A site's generic
// share image (the same image on 3+ of its pages) is left out. A removal request is honoured
// by adding the page or image to state.removed.
import { db, sleep, UA } from "../lib.mjs";
import { parseRobots, readOg } from "./ogimage.mjs";

const BUCKET = "ogp", SHARD = 2000, WIKIS = ["en", "ja"];
const BUDGET_MS = Number(process.env.OGREFS_MINUTES ?? 100) * 60000;
const SKIP = /wikipedia\.org|wikidata\.org|wikimedia\.org|wikiquote\.org|archive\.org|doi\.org|worldcat\.org|books\.google|jstor\.org|viaf\.org|isni\.org|id\.loc\.gov|d-nb\.info|catalogue\.bnf|ndl\.go\.jp|\.pdf($|\?)/i;
// Headlines must name peace or love themselves (GDELT also matches article bodies).
const WORDS = /peace|love|paix|amour|paz|amor|frieden|liebe|pace|amore|vrede|liefde|pokój|miłość|мир[ау]?\b|любов|和平|爱|愛|平和|سلام|حب|사랑|평화|barış|aşk|hòa bình|tình yêu|शांति|प्रेम|ειρήνη|αγάπη|שלום|אהבה|kedamaian|cinta|amani|upendo/i;

const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

async function readJSON(path, fallback) {
  const { data, error } = await db.storage.from(BUCKET).download(path);
  if (error || !data) return fallback;
  try { return JSON.parse(await data.text()); } catch { return fallback; }
}
async function writeJSON(path, value) {
  const { error } = await db.storage.from(BUCKET).upload(path, JSON.stringify(value), {
    upsert: true, contentType: "application/json", cacheControl: "3600",
  });
  if (error) throw error;
}

const robots = new Map(), lastHit = new Map();
async function allowed(url) {
  const u = new URL(url);
  if (!robots.has(u.origin)) {
    let rules = [];
    try {
      const r = await fetch(`${u.origin}/robots.txt`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
      if (r.ok) rules = parseRobots(await r.text());
      else if (r.status === 401 || r.status === 403) rules = [["/", false]];
    } catch { /* no robots.txt: no rules */ }
    robots.set(u.origin, rules);
  }
  const p = u.pathname + u.search;
  let best = null;
  for (const [pre, allow] of robots.get(u.origin)) if (p.startsWith(pre) && (!best || pre.length >= best[0].length)) best = [pre, allow];
  return best ? best[1] : true;
}
async function og(url) {
  if (!(await allowed(url))) return null;
  const h = host(url), wait = (lastHit.get(h) ?? 0) + 1500 - Date.now(); // ≤ 1 request / 1.5 s per site
  lastHit.set(h, Date.now() + Math.max(0, wait));
  if (wait > 0) await sleep(wait);
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(12000) });
  if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) return null;
  if (/noindex|noimageindex/i.test(res.headers.get("x-robots-tag") ?? "")) return null;
  if (res.url !== url && !(await allowed(res.url))) return null;
  const o = readOg(await res.text(), res.url);
  return o && { ...o, page: res.url };
}
async function pool(list, n, fn, until) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < list.length && Date.now() < until) { const x = list[i++]; try { await fn(x); } catch { /* skip this page */ } }
  }));
}

// Wikimedia APIs answer "You are making too many requests" in plain text when busy: wait and retry.
async function wjson(url) {
  for (let i = 1; ; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    const t = await r.text();
    try { if (r.ok) return JSON.parse(t); } catch { /* not JSON */ }
    if (i >= 6) throw new Error(`${r.status} ${t.slice(0, 80)} ${url.slice(0, 120)}`);
    await sleep(30000 * i);
  }
}

async function wikiLinks(qids) {
  const out = new Map(); // qid → [urls]
  for (let i = 0; i < qids.length; i += 50) {
    const j = await wjson(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=sitelinks&sitefilter=${WIKIS.map((w) => w + "wiki").join("|")}&ids=${qids.slice(i, i + 50).join("|")}`);
    for (const [q, e] of Object.entries(j.entities ?? {})) {
      for (const w of WIKIS) {
        const t = e.sitelinks?.[w + "wiki"]?.title;
        if (!t) continue;
        const k = await wjson(`https://${w}.wikipedia.org/w/api.php?action=query&format=json&prop=extlinks&ellimit=500&titles=${encodeURIComponent(t)}`);
        const urls = (Object.values(k.query?.pages ?? {})[0]?.extlinks ?? []).map((x) => x["*"])
          .filter((u) => /^https?:\/\//.test(u) && !SKIP.test(u)).map((u) => u.replace(/^http:/, "https:"));
        out.set(q, [...new Set([...(out.get(q) ?? []), ...urls])]);
        await sleep(250);
      }
    }
  }
  return out;
}

async function gdelt() {
  let r;
  for (let i = 0; i < 3; i++) { if (i) await sleep(15000); r = await fetch(`https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent("(peace OR love)")}&mode=artlist&format=json&maxrecords=250&timespan=24h&sort=datedesc`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) }); if (r.status !== 429) break; }
  if (!r.ok) { console.log(`ogrefs: gdelt ${r.status}`); return []; }
  const j = await r.json().catch(() => ({}));
  return (j.articles ?? []).filter((a) => /^https:/.test(a.socialimage ?? "") && WORDS.test(a.title ?? ""))
    .filter((a) => !/logo|icon|favicon|placeholder|default[-_.]|no[-_]?image|blank\./i.test(a.socialimage))
    .map((a) => [a.socialimage, a.url, a.domain ?? host(a.url), "", "news", (a.title ?? "").replace(/\s+/g, " ").trim().slice(0, 200), (a.seendate ?? "").slice(0, 8)]);
}

export async function crawl(run, _key, { limit } = {}) {
  const until = Date.now() + BUDGET_MS;
  await db.storage.createBucket(BUCKET, { public: true }).catch(() => {}); // exists after the first run
  // state.items: [img, page, site, qid, kind, title, yyyymmdd]
  const state = await readJSON("state.json", { items: [], checked: {}, removed: [] });
  const have = new Set(state.items.map((x) => x[1] + "\t" + x[0]));
  const add = (row) => { const k = row[1] + "\t" + row[0]; if (!have.has(k)) { have.add(k); state.items.push(row); run.inserted++; } };

  // 1. official websites already found by web:og-image
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("assets").select("file_url, original_url, author, entries!inner(wikidata_id, status)")
      .eq("license", "og:image").eq("rights_status", "ok").range(from, from + 999);
    if (error) throw error;
    for (const a of data) if (a.entries?.status !== "hidden") add([a.file_url, a.original_url, a.author ?? host(a.original_url), a.entries?.wikidata_id ?? "", "site", "", ""]);
    if (data.length < 1000) break;
  }
  // 2. today's news
  try { for (const row of await gdelt()) add(row); } catch (e) { console.log(`ogrefs: gdelt skipped, ${e.message}`); }

  // 3. pages cited by Wikipedia articles, a slice of records per run
  const qids = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("entries").select("wikidata_id").not("wikidata_id", "is", null).neq("status", "hidden").order("wikidata_id").range(from, from + 999);
    if (error) throw error;
    for (const r of data) if (!state.checked[r.wikidata_id]) qids.push(r.wikidata_id);
    if (data.length < 1000) break;
  }
  const today = new Date().toISOString().slice(0, 10);
  const batchSize = limit ?? 400;
  for (let i = 0; i < qids.length && Date.now() < until; i += batchSize) {
    const slice = qids.slice(i, i + batchSize);
    let links;
    try { links = await wikiLinks(slice); } catch (e) { console.log(`ogrefs: stopping early, ${e.message}`); break; }
    const jobs = [...links].flatMap(([q, urls]) => urls.map((u) => [q, u]));
    await pool(jobs, 12, async ([q, u]) => {
      run.fetched++;
      const o = await og(u);
      if (o) add([o.url, o.page, o.site ?? host(o.page), q, "ref", "", ""]);
    }, until);
    if (Date.now() < until) for (const q of slice) state.checked[q] = today; // only fully processed slices count
    console.log(`ogrefs: ${Math.min(i + batchSize, qids.length)}/${qids.length} records, ${state.items.length} images`);
    await writeJSON("state.json", state);
    if (limit) break;
  }

  // Publish: drop removed pages/images and sites' generic share images, then shard in random order.
  const removed = new Set(state.removed ?? []);
  const perImg = new Map();
  for (const x of state.items) perImg.set(x[0], (perImg.get(x[0]) ?? 0) + 1);
  const seenImg = new Set();
  const pub = state.items.filter((x) => !removed.has(x[0]) && !removed.has(x[1]) && (x[4] === "site" || perImg.get(x[0]) < 3))
    .filter((x) => (seenImg.has(x[0]) ? false : seenImg.add(x[0])))
    .map(([img, page, site, , kind, title]) => [img, page, site, kind, title]);
  for (let i = pub.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pub[i], pub[j]] = [pub[j], pub[i]]; }
  const shards = Math.max(1, Math.ceil(pub.length / SHARD));
  for (let s = 0; s < shards; s++) await writeJSON(`s/${String(s).padStart(3, "0")}.json`, pub.slice(s * SHARD, (s + 1) * SHARD));
  const byKind = {};
  for (const x of pub) byKind[x[3]] = (byKind[x[3]] ?? 0) + 1;
  await writeJSON("index.json", { total: pub.length, shards, byKind, asof: new Date().toISOString() });
  await writeJSON("state.json", state);
  console.log(`ogrefs: published ${pub.length} images in ${shards} files ${JSON.stringify(byKind)}; records checked ${Object.keys(state.checked).length}`);
}
