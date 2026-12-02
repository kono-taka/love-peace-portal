// Authors of the scholarly works the site counts (title mentions peace, OpenAlex), for the
// names roll (たか 2026-12-02: エンドロールをもっともっと長く). The works themselves are only
// counted (counts.mjs, the same filter); their authors are people named by those traces.
// One gzip JSON file in Supabase Storage (bucket "people", public), so the database does not
// grow: {at, works, names:[name, …]} — distinct OpenAlex authors, in OpenAlex id order.
// ~800 requests; incremental runs repeat it weekly. OpenAlex data is CC0.
import zlib from "node:zlib";
import { db, getJSON, sleep } from "../lib.mjs";

const FILTER = "title.search:peace|peacebuilding|peacekeeping|peacemaking|nonviolence|nonviolent|pacifism|pacifist";
const BUCKET = "people";
const PATH = "openalex/latest.json.gz";

export async function crawl(run, key, { mode, limit } = {}) {
  if (mode !== "full") {
    const { data: last } = await db.from("crawl_runs").select("started_at").eq("source_key", key).eq("status", "ok")
      .order("started_at", { ascending: false }).limit(1);
    if (last?.[0] && Date.now() - new Date(last[0].started_at).getTime() < 7 * 864e5) { console.log("openalex authors: read within 7 days, skipping"); return; }
  }
  const authors = new Map(); // OpenAlex author id -> display name
  let works = 0;
  const take = (r) => {
    for (const w of r.results ?? []) {
      works++;
      for (const a of w.authorships ?? []) {
        const id = a.author?.id, name = a.author?.display_name?.trim();
        if (id && name && !authors.has(id)) authors.set(id, name.slice(0, 120));
      }
    }
    run.fetched += r.results?.length ?? 0;
    return r.results?.length ?? 0;
  };
  const url = (filter, extra) => `https://api.openalex.org/works?filter=${encodeURIComponent(filter)}&per-page=200&select=id,authorships&${extra}`;
  // OpenAlex answers 401 to cursor paging without an API key (2026-12-02), and plain pages stop
  // at 10,000 results: read year by year (a month at a time for a year above 10,000).
  const pages = async (filter, count) => {
    for (let p = 1; p <= Math.ceil(Math.min(count, 10000) / 200); p++) {
      if (!take(await getJSON(url(filter, `page=${p}`)))) break;
      await sleep(120);
    }
  };
  const years = (await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(FILTER)}&group_by=publication_year`)).group_by ?? [];
  for (const g of years) {
    const y = String(g.key);
    if (!/^-?\d+$/.test(y)) continue;
    if (g.count <= 10000) await pages(`${FILTER},publication_year:${y}`, g.count);
    else for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, "0"), last = new Date(Date.UTC(+y, m, 0)).getUTCDate();
      await pages(`${FILTER},from_publication_date:${y}-${mm}-01,to_publication_date:${y}-${mm}-${last}`, 10000);
    }
    if (limit && works >= limit) break;
  }
  const sum = years.reduce((a, g) => a + g.count, 0);
  console.log(`openalex authors: ${works} of ${sum} works read`);
  if (works < 1000 && !limit) throw new Error(`only ${works} works read; the previous file is kept`);
  const ids = [...authors.keys()].sort();
  const data = { at: new Date().toISOString(), works, names: ids.map((id) => authors.get(id)) };
  const body = zlib.gzipSync(JSON.stringify(data), { level: 9 });
  const { error: be } = await db.storage.createBucket(BUCKET, { public: true });
  if (be && !/exist/i.test(be.message)) throw be;
  const { error } = await db.storage.from(BUCKET).upload(PATH, body, { contentType: "application/gzip", upsert: true, cacheControl: "3600" });
  if (error) throw error;
  run.inserted = data.names.length;
  console.log(`openalex authors: works=${works} authors=${data.names.length} stored ${BUCKET}/${PATH} ${(body.length / 1024).toFixed(0)} KB`);
}
