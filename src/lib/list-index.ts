import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";
import { pageEntries } from "@/lib/page-all";

// A light index of every visible entry, for the "List by field and period" list
// (/api/portal/list). The page itself only holds a 3,000-record sample, so the list is
// counted, sorted and paged here over the whole database.
// Row: [id, category, year, ja title | null, en title | null]
export type IndexRow = [string, string | null, number | null, string | null, string | null];

export async function getListIndex(): Promise<IndexRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  return readIndex(null);
}

// The same rows for one category only. A whole-database read is ~70 pages, so a
// section that needs one field (the treaties section: ~900 rows) reads only that.
export async function getCategoryIndex(cat: string): Promise<IndexRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  return readIndex(cat);
}

async function readIndex(cat: string | null): Promise<IndexRow[]> {
  const db = publicClient();
  if (!db) return [];
  const rows = await pageEntries<{ id: string; category: string | null; year_start: number | null; entry_texts: { lang: string; title: string }[] }>(
    db, "id, category, year_start, entry_texts(lang,title)", (q) => {
      const r = q.in("entry_texts.lang", ["ja", "en"]);
      return cat === null ? r : r.eq("category", cat);
    });
  return rows.map((r) => {
    const t = (l: string) => r.entry_texts.find((x) => x.lang === l)?.title ?? null;
    return [r.id, r.category, r.year_start, t("ja"), t("en")];
  });
}

// Same periods as BINS in public/live/index.html. Years before 1 go to the first,
// years from 2010 on to the last.
export const BINS: [string, number, number][] = [
  ["b0", -Infinity, -1], ["b1", 0, 999], ["b2", 1000, 1799], ["b3", 1800, 1899], ["b4", 1900, 1944],
  ["b5", 1945, 1969], ["b6", 1970, 1989], ["b7", 1990, 2009], ["b8", 2010, Infinity],
];
export const binOf = (y: number | null) => (y === null ? null : BINS.find((b) => y >= b[1] && y <= b[2])?.[0] ?? null);
