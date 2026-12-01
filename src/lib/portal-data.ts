import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";

// Feeds the design prototype (template2.html) with live rows, in the prototype's own
// data format, so design and data can move independently.
//
// RAW row: [cat, year, approx, lat, lon, country, media, tags, nameJa, nameEn, sumJa, sumEn, src, firstSeen(YYYY-MM-DD)]
// NEWS: [[date, lang, headline, url, publisher]] — latest news records, newest first
// RELS: [[rowIndexA, rowIndexB, kind]] — relations stated on Wikidata between rows of the sample
//   country and tags are always null: the portal does not group by country, and has no peace/love tags.
// IMGS row: [key, src, licence, author, page, ratio(height/width)]
//   key is what the template derives from the row's source URL (the part after /wiki/).
//   Rows link to their own image by it, so it must be unique to the entry: an image is
//   only sent when the entry's source URL is not shared with any other row (Wikidata
//   items are; Wikiquote theme pages are shared by many quotes and never carry images).
// DATES: { rowIndex: "YYYY-MM-DD" }
// METRICS: { day, v: { metric: { subject: value } } } — latest daily counts (see crawler/sources/counts.mjs)
//
// The browser cannot hold hundreds of thousands of rows, so the client gets a random
// sample (entries are keyed by random UUIDs, so the first N by id are random — nothing
// is chosen by value). Entries that have a relation come first, then the rest; both
// parts are random within themselves. Totals are counted over the whole database.
export const SAMPLE = 3000;

// Commons images are stored at up to 1600–1920 px; the page shows them small, and
// ~600 full-size files made the top page ~10 MB. Send a 500 px standard thumbnail
// (Wikimedia's standard widths: 250, 330, 500, 960, 1280 …). Replace "500px-" with
// "960px-" in the URL where a larger one is needed.
const THUMB = 500;
export function commonsThumb(url: string, width: number | null) {
  const t = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\/.+\/)\d+px-([^/?]+)/);
  if (t) return `${t[1]}${THUMB}px-${t[2]}`;
  const o = url.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w\/\w\w)\/([^/?]+)/);
  if (o && (width ?? 0) > THUMB && !/\.svg$/i.test(o[2])) {
    const name = o[2];
    const tif = /\.(tiff?|pdf|djvu)$/i.test(name) ? ".jpg" : "";
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/${o[1]}/${name}/${THUMB}px-${name}${tif}`;
  }
  return url;
}

// Same key as the template's wpKey().
const wpKey = (u: string) => {
  try { return decodeURIComponent((u.split("/wiki/")[1] || "").split("#")[0]).replace(/_/g, " "); } catch { return ""; }
};

type Row = {
  id: string;
  category: string | null;
  media: string;
  year_start: number | null;
  approx: boolean;
  lat: number | null;
  lon: number | null;
  date_iso: string | null;
  month_day: string | null;
  first_seen_at: string;
  entry_texts: { lang: string; title: string; summary: string | null }[];
  sources: { url: string }[];
  assets: { file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null }[];
};

export async function getPortalData() {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  return buildPortalData();
}

// The same read without the cache, for the snapshot the workflows store (see data.js route).
export async function buildPortalData() {
  const db = publicClient();
  if (!db) return { raw: [], imgs: [], dates: {}, rels: [], news: [], metrics: { day: null, v: {} }, stats: { total: 0, plottable: 0, linked: 0, byCat: {}, byYearCat: {}, sample: 0, asof: null } };

  // Whole-table reads, 1000 rows a request (the API's limit). The row count is asked
  // first so the pages can be fetched several at a time: one after another, the ~80
  // requests made a cold load take over 10 s (after every deploy the CDN copy is gone).
  async function readAll<T>(table: string, cols: string, order: string[], head: () => PromiseLike<{ count: number | null; error: unknown }>) {
    const { count: n, error } = await head();
    if (error) throw error;
    const pages = Math.ceil((n ?? 0) / 1000) + 1; // +1: rows added while reading
    const out: T[][] = new Array(pages);
    let next = 0;
    await Promise.all(Array.from({ length: 8 }, async () => {
      for (let p = next++; p < pages; p = next++) {
        let q = db!.from(table).select(cols);
        for (const o of order) q = q.order(o);
        const { data, error } = await q.range(p * 1000, p * 1000 + 999);
        if (error) throw error;
        out[p] = (data ?? []) as T[];
      }
    }));
    return out.flat();
  }
  // Independent reads, all at once.
  // Query builders only run when awaited; Promise.resolve starts them now.
  const newsQ = Promise.resolve(db.from("entries")
    .select("date_iso, first_seen_at, entry_texts(lang,title), sources(url,publisher)")
    .eq("category", "observe").not("date_iso", "is", null)
    .order("date_iso", { ascending: false }).order("first_seen_at", { ascending: false }).limit(40));
  const lastQ = Promise.resolve(db.from("metrics_daily").select("day").order("day", { ascending: false }).limit(1));
  const plottableQ = Promise.resolve(db.from("entries").select("id", { count: "exact", head: true })
    .not("year_start", "is", null).not("category", "is", null));
  const byCatP = (async () => {
    const { data: cats } = await db.from("categories").select("key");
    const out: Record<string, number> = {};
    await Promise.all((cats ?? []).map(async ({ key }) => {
      const { count: n } = await db.from("entries").select("id", { count: "exact", head: true }).eq("category", key);
      out[key] = n ?? 0;
    }));
    return out;
  })();
  // Relations stated on Wikidata (crawler/sources/relations.mjs).
  const relsP = readAll<{ from_id: string; to_id: string; kind: string }>("relations", "from_id, to_id, kind", ["from_id", "to_id", "kind"],
    () => db.from("relations").select("from_id", { count: "exact", head: true }));
  const allP = readAll<{ id: string; category: string | null; year_start: number | null }>("entries", "id, category, year_start", ["id"],
    () => db.from("entries").select("id", { count: "exact", head: true }));
  const [rels, allRaw] = await Promise.all([relsP, allP]);
  // Pages read at the same time can overlap by a row or two if rows were added meanwhile.
  const seenId = new Set<string>();
  const all = allRaw.filter((e) => !seenId.has(e.id) && !!seenId.add(e.id));
  const linked = new Set<string>();
  for (const r of rels) { linked.add(r.from_id); linked.add(r.to_id); }
  // Sample: entries with a year and a category, in random-UUID order. Entries that have
  // at least one relation come first, so the network shows real links; the rest fill up.
  // One light pass over every entry: the sample is drawn from it, and the whole-database
  // counts per category and year (DBSTATS.byYearCat) come from it.
  // byYearCat: { category or "_" : { year or "?" : count } }
  const byYearCat: Record<string, Record<string, number>> = {};
  for (const e of all) {
    const c = (byYearCat[e.category ?? "_"] ??= {});
    const y = e.year_start === null ? "?" : String(e.year_start);
    c[y] = (c[y] ?? 0) + 1;
  }
  const ids = all.filter((e) => e.year_start !== null && e.category !== null).map((e) => e.id);
  const linkedIds = ids.filter((id) => linked.has(id));
  const chosen = [...linkedIds.slice(0, SAMPLE), ...ids.filter((id) => !linked.has(id))].slice(0, SAMPLE);
  const byId = new Map<string, Row>();
  const chunks: string[][] = [];
  for (let i = 0; i < chosen.length; i += 100) chunks.push(chosen.slice(i, i + 100));
  for (let i = 0; i < chunks.length; i += 10) {
    await Promise.all(chunks.slice(i, i + 10).map(async (ids) => {
      const { data, error } = await db
        .from("entries")
        .select("id, category, media, year_start, approx, lat, lon, date_iso, month_day, first_seen_at, entry_texts(lang,title,summary), sources(url), assets(file_url,original_url,license,author,width,height)")
        .in("id", ids);
      if (error) throw error;
      for (const r of data as Row[]) byId.set(r.id, r);
    }));
  }
  const rows = chosen.map((id) => byId.get(id)).filter((r): r is Row => !!r);
  // Whole-database counts, so the page can state what the sample is drawn from.
  // byCat: entries per category (any year); plottable: entries with both a year and a category.
  const count = all.length;
  const byCat = await byCatP;
  const { count: plottable } = await plottableQ;

  const srcCount = new Map<string, number>();
  for (const r of rows) { const u = r.sources[0]?.url ?? ""; srcCount.set(u, (srcCount.get(u) ?? 0) + 1); }
  // An image file shown for more than one row is not specific to any of them (a site's
  // shared link-preview picture, for instance), so it is not sent for any.
  const fileCount = new Map<string, number>();
  for (const r of rows) { const f = r.assets[0]?.file_url; if (f) fileCount.set(f, (fileCount.get(f) ?? 0) + 1); }
  const raw: unknown[] = [];
  const index = new Map<string, number>();
  const imgs: unknown[] = [];
  const dates: Record<number, string> = {};
  for (const r of rows) {
    const t = (l: string) => r.entry_texts.find((x) => x.lang === l);
    const ja = t("ja");
    const en = t("en") ?? r.entry_texts.find((x) => x.lang !== "ja") ?? ja;
    if (!en) continue;
    const i = raw.length;
    index.set(r.id, raw.length);
    raw.push([r.category, r.year_start, r.approx ? 1 : 0, r.lat, r.lon, null, r.media, null, ja?.title ?? null, en.title, ja?.summary ?? null, en.summary ?? "", r.sources[0]?.url ?? null, r.first_seen_at.slice(0, 10)]);
    if (r.month_day && r.date_iso) dates[i] = r.date_iso;
    const a = r.assets[0];
    const src = r.sources[0]?.url ?? "";
    const key = wpKey(src);
    // og:image link previews often state no size; 1200×630 is the format's usual shape.
    const ratio = a?.width && a?.height ? +(a.height / a.width).toFixed(3) : a?.license === "og:image" ? 0.525 : null;
    if (a?.file_url && ratio && key && srcCount.get(src) === 1 && fileCount.get(a.file_url) === 1) imgs.push([key, a.license === "og:image" ? a.file_url : commonsThumb(a.file_url, a.width), a.license, a.author ?? "", a.original_url, ratio]);
  }
  // RELS: [rowIndexA, rowIndexB, kind] for relations whose both ends are in the sample.
  const relsOut: [number, number, string][] = [];
  for (const r of rels) {
    const a = index.get(r.from_id), b = index.get(r.to_id);
    if (a !== undefined && b !== undefined) relsOut.push([a, b, r.kind]);
  }
  // NEWS: the 40 most recent news records (category "observe"), newest first:
  // [date, lang, headline, url, publisher]. Ordered by date only.
  const { data: newsRows } = await newsQ;
  const news = (newsRows ?? []).map((n) => {
    const t = (n.entry_texts as { lang: string; title: string }[])[0];
    const src = (n.sources as { url: string; publisher: string | null }[])[0];
    return [n.date_iso, t?.lang ?? null, t?.title ?? "", src?.url ?? null, src?.publisher ?? null];
  });
  // Latest daily counts: METRICS.v[metric][subject] = value, all taken on METRICS.day.
  const metrics: { day: string | null; v: Record<string, Record<string, number>> } = { day: null, v: {} };
  const { data: last } = await lastQ;
  if (last?.[0]) {
    metrics.day = last[0].day;
    // A source that failed or had nothing published yet on the latest day (e.g. Wikipedia
    // pageviews right after midnight UTC) keeps its newest earlier value, up to a week back.
    const since = new Date(Date.parse(metrics.day + "T00:00:00Z") - 7 * 864e5).toISOString().slice(0, 10);
    const { data: ms } = await db.from("metrics_daily").select("metric, subject, value, day").gte("day", since).order("day", { ascending: false }).limit(20000);
    for (const m of ms ?? []) {
      if (m.metric === "mayors_for_peace:member_cities") continue; // known bad pattern on 2026-11-30
      if (m.metric === "wikipedia:pageviews_all_languages" && !Number(m.value)) continue; // day not published yet when it ran
      const byS = (metrics.v[m.metric] ??= {});
      if (!(m.subject in byS)) byS[m.subject] = Number(m.value);
    }
  }
  return { raw, imgs, dates, rels: relsOut, news, metrics, stats: { total: count ?? 0, plottable: plottable ?? 0, linked: linkedIds.length, byCat, byYearCat, sample: raw.length, asof: new Date().toISOString() } };
}
