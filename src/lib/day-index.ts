import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";
import { pageEntries } from "@/lib/page-all";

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
    (q) => q.not("month_day", "is", null).not("year_start", "is", null).neq("status", "hidden").in("entry_texts.lang", ["ja", "en"]));
  return rows.map((r) => {
    const t = (l: string) => r.entry_texts.find((x) => x.lang === l)?.title ?? null;
    return [r.month_day, r.year_start as number, t("ja"), t("en")];
  });
}
