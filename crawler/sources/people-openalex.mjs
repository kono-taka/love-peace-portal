// Authors of the scholarly works the site counts (title mentions peace, OpenAlex), for the
// names roll (たか 2026-12-02: エンドロールをもっともっと長く). The works themselves are only
// counted (counts.mjs, the same filter); their authors are people named by those traces.
// One gzip JSON file in Supabase Storage (bucket "people", public), so the database does not
// grow: {at, works, years:{year: works read}, authors:[[OpenAlex id, name], …]}.
// OpenAlex without a key answers 401 to cursor paging and 429 after a few hundred requests
// (2026-12-02), so the file is read back and filled in year by year across daily runs; once
// every year is read, it starts over a week later (authors are kept, so the list only grows).
// OpenAlex data is CC0.
import zlib from "node:zlib";
import { db, sleep, UA } from "../lib.mjs";

const FILTER = "title.search:peace|peacebuilding|peacekeeping|peacemaking|nonviolence|nonviolent|pacifism|pacifist";
const BUCKET = "people";
const PATH = "openalex/latest.json.gz";

class Limited extends Error {}
async function oa(url) {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (res.ok) return res.json();
    const body = (await res.text()).slice(0, 300);
    if (res.status === 429 || res.status === 401) {
      if (i >= 2) throw new Limited(`${res.status} ${body}`);
      await sleep(Math.min(120, Number(res.headers.get("retry-after")) || 60) * 1000);
      continue;
    }
    if (i >= 3) throw new Error(`${res.status} ${url.slice(0, 200)} ${body}`);
    await sleep(2000 * 2 ** i);
  }
}

async function load() {
  const { data } = await db.storage.from(BUCKET).download(PATH);
  if (!data) return null;
  const buf = Buffer.from(await data.arrayBuffer());
  try { return JSON.parse((buf[0] === 0x1f && buf[1] === 0x8b ? zlib.gunzipSync(buf) : buf).toString("utf8")); } catch { return null; }
}

async function save(state) {
  const body = zlib.gzipSync(JSON.stringify(state), { level: 9 });
  const { error } = await db.storage.from(BUCKET).upload(PATH, body, { contentType: "application/gzip", upsert: true, cacheControl: "3600" });
  if (error) throw error;
  return body.length;
}

export async function crawl(run, key, { mode } = {}) {
  const { error: be } = await db.storage.createBucket(BUCKET, { public: true });
  if (be && !/exist/i.test(be.message)) throw be;
  const prev = await load();
  const authors = new Map(prev?.authors ?? []);
  let years = prev?.years ?? {};
  const groups = (await oa(`https://api.openalex.org/works?filter=${encodeURIComponent(FILTER)}&group_by=publication_year`)).group_by ?? [];
  const todo = () => groups.filter((g) => /^-?\d+$/.test(String(g.key)) && years[g.key] == null);
  if (!todo().length) {
    if (mode !== "full" && prev?.done && Date.now() - new Date(prev.done).getTime() < 7 * 864e5) { console.log("openalex authors: every year read within 7 days"); return; }
    years = {};
  }
  const take = (r) => {
    for (const w of r.results ?? []) for (const a of w.authorships ?? []) {
      const id = a.author?.id?.split("/").pop(), name = a.author?.display_name?.trim();
      if (id && name) authors.set(id, name.slice(0, 120));
    }
    run.fetched += r.results?.length ?? 0;
    return r.results?.length ?? 0;
  };
  const url = (filter, p) => `https://api.openalex.org/works?filter=${encodeURIComponent(filter)}&per-page=200&select=id,authorships&page=${p}`;
  // plain pages stop at 10,000 results: a year above that is read a month at a time
  const pages = async (filter, count) => {
    let n = 0;
    for (let p = 1; p <= Math.ceil(Math.min(count, 10000) / 200); p++) {
      const k = take(await oa(url(filter, p)));
      n += k;
      if (k < 200) break;
      await sleep(300);
    }
    return n;
  };
  let limited = null;
  try {
    for (const g of todo().sort((a, b) => Number(b.key) - Number(a.key))) {
      const y = String(g.key);
      let n = 0;
      if (g.count <= 10000) n = await pages(`${FILTER},publication_year:${y}`, g.count);
      else for (let m = 1; m <= 12; m++) {
        const mm = String(m).padStart(2, "0"), last = new Date(Date.UTC(+y, m, 0)).getUTCDate();
        n += await pages(`${FILTER},from_publication_date:${y}-${mm}-01,to_publication_date:${y}-${mm}-${last}`, 10000);
      }
      years[y] = n;
      console.log(`openalex authors: ${y} ${n}/${g.count} works, ${authors.size} authors so far`);
    }
  } catch (e) {
    if (!(e instanceof Limited)) throw e;
    limited = e.message;
  }
  const left = todo().length;
  const state = { at: new Date().toISOString(), done: left ? prev?.done ?? null : new Date().toISOString(), works: Object.values(years).reduce((a, b) => a + b, 0), years, authors: [...authors].sort((a, b) => (a[0] < b[0] ? -1 : 1)) };
  const size = await save(state);
  run.inserted = authors.size;
  console.log(`openalex authors: ${authors.size} authors, ${state.works} works read, ${left} years left, stored ${BUCKET}/${PATH} ${(size / 1024).toFixed(0)} KB${limited ? ` (stopped: ${limited})` : ""}`);
}
