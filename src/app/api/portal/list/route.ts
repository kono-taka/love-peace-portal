import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { commonsThumb } from "@/lib/portal-data";
import { getListIndex, getCategoryIndex, binOf, type IndexRow } from "@/lib/list-index";
import { headings, headOf, headRank, type Script } from "@/lib/initials";

// The "List by field and period" list over the whole database (the page only holds a sample).
//   ?cat=<category, or _ for records with no category>&bin=<b0..b8>&q=<words>&sort=year|yearDesc|name&head=<heading>&lang=<site lang>&page=<1..>
//   head (with sort=name): only the names filed under that heading (A, か, 漢 …), paged on their own
// Response:
//   total  — records matching cat, bin and q
//   byCat  — records matching q, per category (only when q is given; otherwise the page
//            counts from DBSTATS.byYearCat)
//   byBin  — records matching q and cat, per period (only when q is given)
//   rows   — up to 50 records of the page, each { row: RAW-format row (14 fields), img }
//   heads  — only with sort=name: dictionary headings [writing system, heading, index of its first record, count]
//            over the whole sorted list (before head is applied), so the page can show every heading
export const maxDuration = 60;
const PAGE = 50;
const SORTED = new Map<string, { at: number; n: number; sorted: IndexRow[]; hd: Map<IndexRow, [Script, string]>; heads: [Script, string, number, number][] }>();

export async function GET(req: NextRequest) {
  await connection();
  const p = req.nextUrl.searchParams;
  const cat = p.get("cat") ?? "";
  const bin = p.get("bin") ?? "";
  const q = (p.get("q") ?? "").replace(/["\\*%]/g, " ").trim().slice(0, 100);
  const sort = p.get("sort") ?? "year";
  const lang = p.get("lang") ?? "en";
  const page = Math.max(1, Math.min(100000, Number(p.get("page")) || 1));
  const head = (p.get("head") ?? "").slice(0, 8);
  if (!/^[a-z_]{0,30}$/.test(cat) || !/^(b[0-8])?$/.test(bin) || !["year", "yearDesc", "name"].includes(sort)) {
    return Response.json({ error: "bad request" }, { status: 400 });
  }
  const db = publicClient();
  if (!db) return Response.json({ total: 0, rows: [] }, { status: 503 });

  // Records with no category are not in any field, and not in "All" on the page either.
  // cat=_ lists exactly those records (the page shows them as their own band, "No field").
  const none = cat === "_";
  // One field without words (the field pages) reads only that field's rows: one page from the
  // database instead of ~70, so a cold start does not run into the time limit.
  const one = !!cat && !none && !q;
  const base = one ? await getCategoryIndex(cat) : await getListIndex();
  let idx: IndexRow[] = one ? base : base.filter((r) => (none ? r[1] === null : r[1] !== null));
  let byCat: Record<string, number> | undefined, byBin: Record<string, number> | undefined;
  if (q) {
    // Words in names and summaries (Japanese and English texts, as on the page).
    const hit = new Set<string>();
    const pat = `"*${q}*"`;
    for (let from = 0; from < 50000; from += 1000) {
      const { data, error } = await db.from("entry_texts").select("entry_id")
        .in("lang", ["ja", "en"]).or(`title.ilike.${pat},summary.ilike.${pat}`)
        .order("entry_id").order("lang").range(from, from + 999);
      if (error) return Response.json({ error: "database", code: error.code }, { status: 502 });
      for (const r of data ?? []) hit.add(r.entry_id as string);
      if (!data || data.length < 1000) break;
    }
    idx = idx.filter((r) => hit.has(r[0]));
    byCat = {};
    for (const r of idx) if (r[1]) byCat[r[1]] = (byCat[r[1]] ?? 0) + 1;
  }
  if (cat && !none) idx = idx.filter((r) => r[1] === cat);
  if (q) {
    byBin = {};
    for (const r of idx) { const b = binOf(r[2]); if (b) byBin[b] = (byBin[b] ?? 0) + 1; }
  }
  if (bin) idx = idx.filter((r) => binOf(r[2]) === bin);

  // Same order as the page: records with no year go last; ties by id (random).
  const name = (r: IndexRow) => (lang === "ja" ? r[3] || r[4] : r[4] || r[3]) || "";
  let sorted: IndexRow[], hd: Map<IndexRow, [Script, string]> | undefined, heads: [Script, string, number, number][] | undefined;
  if (sort === "name") {
    // Sorting ~50,000 names by collator takes seconds, so the sorted list is kept per index,
    // selection and language for 10 minutes while this instance lives.
    const key = `${one ? cat : none ? "_" : ""}|${bin}|${lang}`;
    const c = q ? undefined : SORTED.get(key);
    if (c && c.n === base.length && Date.now() - c.at < 600_000) ({ sorted, hd, heads } = c);
    else {
      const coll = new Intl.Collator(lang);
      // Name order is a dictionary's: by writing system (the visitor's own first), then heading, then the collator.
      const rankOf = headRank(lang);
      const m = new Map<IndexRow, [Script, string]>(), rank = new Map<IndexRow, number>(), key2 = new Map<IndexRow, string>();
      for (const r of idx) { const h = headOf(name(r)); m.set(r, h); rank.set(r, rankOf(h)); key2.set(r, name(r)); }
      sorted = [...idx].sort((a, b) => rank.get(a)! - rank.get(b)! || coll.compare(key2.get(a)!, key2.get(b)!) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      hd = m;
      heads = headings(sorted.map((r) => m.get(r)!));
      if (!q) { SORTED.set(key, { at: Date.now(), n: base.length, sorted, hd, heads }); if (SORTED.size > 60) SORTED.delete(SORTED.keys().next().value!); }
    }
  } else {
    const yr = (r: IndexRow, d: 1 | -1) => (r[2] === null ? Infinity : d * r[2]);
    const d = sort === "year" ? 1 : -1;
    sorted = [...idx].sort((a, b) => yr(a, d) - yr(b, d) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  }
  const list = sort === "name" && head ? sorted.filter((r) => hd!.get(r)![1] === head) : sorted;
  const ids = list.slice((page - 1) * PAGE, page * PAGE).map((r) => r[0]);

  const { data, error } = ids.length
    ? await db.from("entries")
      .select("id, category, media, year_start, approx, lat, lon, first_seen_at, entry_texts(lang,title,summary), sources(url), assets(file_url,original_url,license,author,width,height)")
      .in("id", ids)
    : { data: [], error: null };
  if (error) return Response.json({ error: "database", code: error.code }, { status: 502 });
  const byId = new Map((data ?? []).map((r) => [r.id as string, r]));
  const rows = ids.map((id) => byId.get(id)).filter((r) => !!r).map((r) => {
    const texts = r.entry_texts as { lang: string; title: string; summary: string | null }[];
    const ja = texts.find((x) => x.lang === "ja");
    const en = texts.find((x) => x.lang === "en") ?? texts.find((x) => x.lang !== "ja") ?? ja;
    const src = (r.sources as { url: string }[])[0]?.url ?? null;
    const row = [r.category, r.year_start, r.approx ? 1 : 0, r.lat, r.lon, null, r.media, null, ja?.title ?? null, en?.title ?? null, ja?.summary ?? null, en?.summary ?? "", src, String(r.first_seen_at).slice(0, 10)];
    const a = (r.assets as { file_url: string | null; original_url: string; license: string; author: string | null; width: number | null; height: number | null }[])[0];
    const ratio = a?.width && a?.height ? +(a.height / a.width).toFixed(3) : a?.license === "og:image" ? 0.525 : null;
    const img = a?.file_url && ratio
      ? { src: a.license === "og:image" ? a.file_url : commonsThumb(a.file_url, a.width), by: a.author ?? "", lic: a.license, page: a.original_url, ratio }
      : null;
    return { row, img };
  });
  return Response.json({ total: list.length, byCat, byBin, heads, rows }, { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
