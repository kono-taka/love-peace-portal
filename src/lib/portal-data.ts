import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";

// Feeds the design prototype (template2.html) with live rows, in the prototype's own
// data format, so design and data can move independently.
//
// RAW row: [cat, year, approx, lat, lon, country, media, tags, nameJa, nameEn, sumJa, sumEn, src]
//   country and tags are always null: the portal does not group by country, and has no peace/love tags.
// IMGS row: [key, src, licence, author, page, ratio(height/width)]
//   key is what the template derives from the row's source URL (the part after /wiki/).
//   Rows link to their own image by it, so it must be unique to the entry: an image is
//   only sent when the entry's source URL is not shared with any other row (Wikidata
//   items are; Wikiquote theme pages are shared by many quotes and never carry images).
// DATES: { rowIndex: "YYYY-MM-DD" }
// METRICS: { day, v: { metric: { subject: value } } } — latest daily counts (see crawler/sources/counts.mjs)
//
// The browser cannot hold hundreds of thousands of rows, so the client gets a uniform
// random sample (entries are keyed by random UUIDs, so the first N by id are a random
// sample — nothing is chosen by value). Totals are counted over the whole database.
export const SAMPLE = 3000;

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
  entry_texts: { lang: string; title: string; summary: string | null }[];
  sources: { url: string }[];
  assets: { file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null }[];
};

export async function getPortalData() {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  const db = publicClient();
  if (!db) return { raw: [], imgs: [], dates: {}, metrics: { day: null, v: {} }, stats: { total: 0, plottable: 0, byCat: {}, sample: 0, asof: null } };

  const rows: Row[] = [];
  for (let from = 0; rows.length < SAMPLE; from += 1000) {
    const { data, error } = await db
      .from("entries")
      .select("id, category, media, year_start, approx, lat, lon, date_iso, month_day, entry_texts(lang,title,summary), sources(url), assets(file_url,original_url,license,author,width,height)")
      .not("year_start", "is", null)
      .not("category", "is", null)
      .order("id")
      .range(from, Math.min(from + 999, SAMPLE - 1));
    if (error) throw error;
    rows.push(...(data as Row[]));
    if (data.length < 1000) break;
  }
  const { count } = await db.from("entries").select("id", { count: "exact", head: true });
  // Whole-database counts, so the page can state what the sample is drawn from.
  // byCat: entries per category (any year); plottable: entries with both a year and a category.
  const { data: cats } = await db.from("categories").select("key");
  const byCat: Record<string, number> = {};
  await Promise.all((cats ?? []).map(async ({ key }) => {
    const { count: n } = await db.from("entries").select("id", { count: "exact", head: true }).eq("category", key);
    byCat[key] = n ?? 0;
  }));
  const { count: plottable } = await db.from("entries").select("id", { count: "exact", head: true })
    .not("year_start", "is", null).not("category", "is", null);

  const srcCount = new Map<string, number>();
  for (const r of rows) { const u = r.sources[0]?.url ?? ""; srcCount.set(u, (srcCount.get(u) ?? 0) + 1); }
  const raw: unknown[] = [];
  const imgs: unknown[] = [];
  const dates: Record<number, string> = {};
  for (const r of rows) {
    const t = (l: string) => r.entry_texts.find((x) => x.lang === l);
    const ja = t("ja");
    const en = t("en") ?? r.entry_texts.find((x) => x.lang !== "ja") ?? ja;
    if (!en) continue;
    const i = raw.length;
    raw.push([r.category, r.year_start, r.approx ? 1 : 0, r.lat, r.lon, null, r.media, null, ja?.title ?? null, en.title, ja?.summary ?? null, en.summary ?? "", r.sources[0]?.url ?? null]);
    if (r.month_day && r.date_iso) dates[i] = r.date_iso;
    const a = r.assets[0];
    const src = r.sources[0]?.url ?? "";
    const key = wpKey(src);
    // og:image link previews often state no size; 1200×630 is the format's usual shape.
    const ratio = a?.width && a?.height ? +(a.height / a.width).toFixed(3) : a?.license === "og:image" ? 0.525 : null;
    if (a?.file_url && ratio && key && srcCount.get(src) === 1) imgs.push([key, a.file_url, a.license, a.author ?? "", a.original_url, ratio]);
  }
  // Latest daily counts: METRICS.v[metric][subject] = value, all taken on METRICS.day.
  const metrics: { day: string | null; v: Record<string, Record<string, number>> } = { day: null, v: {} };
  const { data: last } = await db.from("metrics_daily").select("day").order("day", { ascending: false }).limit(1);
  if (last?.[0]) {
    metrics.day = last[0].day;
    const { data: ms } = await db.from("metrics_daily").select("metric, subject, value").eq("day", metrics.day).limit(5000);
    for (const m of ms ?? []) {
      if (m.metric === "mayors_for_peace:member_cities") continue; // known bad pattern on 2026-11-30
      (metrics.v[m.metric] ??= {})[m.subject] = Number(m.value);
    }
  }
  return { raw, imgs, dates, metrics, stats: { total: count ?? 0, plottable: plottable ?? 0, byCat, sample: raw.length, asof: new Date().toISOString() } };
}
