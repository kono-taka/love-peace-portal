// Read-only report: per category, how many visible traces, how many have a year, a
// point, an image, and which item types / source keys they come from, plus a random
// sample of titles. Used to plan top-page sections for thin categories. Writes nothing.
import { db, getJSON } from "../lib.mjs";

const log = (...a) => console.log("REPORT\t" + a.join("\t"));
const SAMPLE = 25;

async function all(table, cols, filter = (q) => q) {
  const out = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await filter(db.from(table).select(cols)).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  return out;
}

export async function crawl(run) {
  const rows = await all("entries", "id, category, media, source_key, year_start, lat, raw->types", (q) => q.neq("status", "hidden"));
  log("total", rows.length);
  const imgs = new Set();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("assets").select("entry_id").eq("rights_status", "ok").range(from, from + 999);
    if (error) throw error;
    for (const a of data) imgs.add(a.entry_id);
    if (data.length < 1000) break;
  }
  const by = new Map();
  for (const r of rows) {
    const c = r.category ?? "(none)";
    if (!by.has(c)) by.set(c, []);
    by.get(c).push(r);
  }
  const typeIds = new Set();
  const stats = [];
  for (const [c, list] of [...by].sort((a, b) => b[1].length - a[1].length)) {
    const cnt = (f) => list.filter(f).length;
    const tally = (f) => { const m = new Map(); for (const r of list) for (const k of [].concat(f(r) ?? [])) m.set(k, (m.get(k) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
    const types = tally((r) => (r.types ?? []).slice(0, 1)).slice(0, 12);
    types.forEach(([t]) => typeIds.add(t));
    const src = tally((r) => r.source_key.replace(/:Q\d+$|:\d+$|:[^:]{12,}$/, "")).slice(0, 8);
    const media = tally((r) => r.media).slice(0, 6);
    log("cat", c, list.length, `year=${cnt((r) => r.year_start != null)}`, `point=${cnt((r) => r.lat != null)}`, `img=${cnt((r) => imgs.has(r.id))}`);
    stats.push({ c, list, types, src, media });
  }
  const labels = {};
  const ids = [...typeIds];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=en&ids=${ids.slice(i, i + 50).join("|")}`);
    for (const [id, e] of Object.entries(r.entities ?? {})) labels[id] = e.labels?.en?.value ?? "";
  }
  for (const { c, list, types, src, media } of stats) {
    log("types", c, types.map(([t, n]) => `${labels[t] || t}:${n}`).join(" | "));
    log("src", c, src.map(([t, n]) => `${t}:${n}`).join(" | "));
    log("media", c, media.map(([t, n]) => `${t}:${n}`).join(" | "));
    const pick = [...list].sort(() => Math.random() - 0.5).slice(0, SAMPLE).map((r) => r.id);
    const { data } = await db.from("entry_texts").select("entry_id, lang, title").in("entry_id", pick).in("lang", ["ja", "en"]);
    const t = new Map();
    for (const x of data ?? []) if (!t.has(x.entry_id) || x.lang === "ja") t.set(x.entry_id, x.title);
    log("sample", c, pick.map((id) => t.get(id)).filter(Boolean).join(" / "));
  }
}
