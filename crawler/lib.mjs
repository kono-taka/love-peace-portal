// Shared helpers for all crawlers. Writes use the service role key (never shipped to the site).
import { createClient } from "@supabase/supabase-js";

export const UA =
  process.env.CRAWLER_USER_AGENT ??
  "LovePeacePortalBot/0.1 (https://github.com/kono-taka/love-peace-portal)";

let client;
function getDb() {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  return (client = createClient(url, key, { auth: { persistSession: false } }));
}
// Lazy, so parsers can be imported and tested without credentials.
export const db = new Proxy({}, { get: (_, k) => getDb()[k] });

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getJSON(url, init = {}, tries = 4) {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { ...init, headers: { "User-Agent": UA, Accept: "application/json", ...init.headers } });
    if (res.ok) return res.json();
    if (i >= tries - 1 || ![429, 500, 502, 503, 504].includes(res.status)) {
      throw new Error(`${res.status} ${url.slice(0, 200)}`);
    }
    await sleep(2000 * 2 ** i);
  }
}

// --- run log ---------------------------------------------------------------
export async function startRun(sourceKey, mode, description) {
  await db.from("crawl_sources").upsert({ key: sourceKey, description }, { onConflict: "key", ignoreDuplicates: false });
  const { data, error } = await db.from("crawl_runs").insert({ source_key: sourceKey, mode }).select("id").single();
  if (error) throw error;
  return { id: data.id, sourceKey, fetched: 0, inserted: 0, updated: 0 };
}

export async function finishRun(run, error, cursor) {
  await db.from("crawl_runs").update({
    finished_at: new Date().toISOString(),
    status: error ? "error" : "ok",
    fetched: run.fetched, inserted: run.inserted, updated: run.updated,
    error: error ? String(error.stack ?? error).slice(0, 4000) : null,
  }).eq("id", run.id);
  const patch = { last_run_at: new Date().toISOString() };
  if (cursor !== undefined) patch.cursor = cursor;
  await db.from("crawl_sources").update(patch).eq("key", run.sourceKey);
}

export async function getCursor(sourceKey) {
  const { data } = await db.from("crawl_sources").select("cursor").eq("key", sourceKey).maybeSingle();
  return data?.cursor ?? null;
}

// --- idempotent upsert of one entry with its texts, sources and assets ----------
// Re-running a crawl never duplicates: rows are keyed by source_key / (entry, url).
export async function upsertEntry(run, e) {
  const { texts = [], sources = [], assets = [], ...row } = e;
  const { data: existing } = await db.from("entries").select("id").eq("source_key", row.source_key).maybeSingle();
  const { data, error } = await db
    .from("entries")
    .upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: "source_key" })
    .select("id")
    .single();
  if (error) throw error;
  if (existing) run.updated++;
  else run.inserted++;
  const id = data.id;
  if (texts.length) {
    const { error: te } = await db.from("entry_texts").upsert(texts.map((t) => ({ entry_id: id, ...t })), { onConflict: "entry_id,lang" });
    if (te) throw te;
  }
  if (sources.length) {
    const { error: se } = await db.from("sources").upsert(sources.map((s) => ({ entry_id: id, ...s })), { onConflict: "entry_id,url" });
    if (se) throw se;
  }
  if (assets.length) {
    const { error: ae } = await db.from("assets").upsert(assets.map((a) => ({ entry_id: id, ...a })), { onConflict: "entry_id,original_url" });
    if (ae) throw ae;
  }
  return id;
}

// --- bulk version: one round trip per table per batch -----------------------------
// Use for large sources. Duplicate source_keys inside a batch are merged (last wins).
export async function upsertMany(run, list) {
  const byKey = new Map(list.map((e) => [e.source_key, e]));
  const all = [...byKey.values()];
  // Keep each request small: the existence check puts keys in the URL.
  for (let i = 0; i < all.length; i += 100) await upsertChunk(run, all.slice(i, i + 100));
}

async function upsertChunk(run, items) {
  if (!items.length) return;
  const keys = items.map((e) => e.source_key);
  const { data: before, error: be } = await db.from("entries").select("source_key").in("source_key", keys);
  if (be) throw be;
  const existed = new Set(before.map((r) => r.source_key));
  const now = new Date().toISOString();
  const rows = items.map(({ texts, sources, assets, ...row }) => ({ ...row, updated_at: now }));
  const { data, error } = await db.from("entries").upsert(rows, { onConflict: "source_key" }).select("id, source_key");
  if (error) throw error;
  const idOf = new Map(data.map((r) => [r.source_key, r.id]));
  for (const k of keys) {
    if (existed.has(k)) run.updated++;
    else run.inserted++;
  }
  const texts = [], sources = [], assets = [];
  for (const e of items) {
    const id = idOf.get(e.source_key);
    for (const t of e.texts ?? []) texts.push({ entry_id: id, ...t });
    for (const x of e.sources ?? []) sources.push({ entry_id: id, ...x });
    for (const a of e.assets ?? []) assets.push({ entry_id: id, ...a });
  }
  const dedupe = (arr, f) => [...new Map(arr.map((x) => [f(x), x])).values()];
  if (texts.length) {
    const { error: te } = await db.from("entry_texts").upsert(dedupe(texts, (t) => t.entry_id + t.lang), { onConflict: "entry_id,lang" });
    if (te) throw te;
  }
  if (sources.length) {
    const { error: se } = await db.from("sources").upsert(dedupe(sources, (x) => x.entry_id + x.url), { onConflict: "entry_id,url" });
    if (se) throw se;
  }
  if (assets.length) {
    const { error: ae } = await db.from("assets").upsert(dedupe(assets, (a) => a.entry_id + a.original_url), { onConflict: "entry_id,original_url" });
    if (ae) throw ae;
  }
}
