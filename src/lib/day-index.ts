import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";
import { pageEntries, titleLangs, titlePair } from "@/lib/page-all";

// Every visible entry dated to the day, for the "days" section: [MM-DD, year, ja title | null, en title | null].
export type DayRow = [string, number, string | null, string | null];

export async function getDayIndex(): Promise<DayRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  const db = publicClient();
  if (!db) return [];
  const rows = await pageEntries<{ id: string; month_day: string; year_start: number | null; entry_texts: { lang: string; title: string }[] }>(
    db, "id, month_day, year_start, entry_texts(lang,title)",
    (q) => titleLangs(q.not("month_day", "is", null).not("year_start", "is", null).neq("status", "hidden")));
  return rows.map((r) => [r.month_day, r.year_start as number, ...titlePair(r.entry_texts)]);
}
