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
  let cursor = "*", works = 0;
  while (cursor) {
    const r = await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(FILTER)}&per-page=200&cursor=${encodeURIComponent(cursor)}&select=id,authorships`);
    for (const w of r.results ?? []) {
      works++;
      for (const a of w.authorships ?? []) {
        const id = a.author?.id, name = a.author?.display_name?.trim();
        if (id && name && !authors.has(id)) authors.set(id, name.slice(0, 120));
      }
    }
    run.fetched += r.results?.length ?? 0;
    cursor = r.results?.length ? r.meta?.next_cursor : null;
    if (limit && works >= limit) break;
    await sleep(120);
  }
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
