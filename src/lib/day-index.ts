import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "@/lib/supabase";

// Every visible entry dated to the day, for the "days" section: [MM-DD, year, ja title | null, en title | null].
export type DayRow = [string, number, string | null, string | null];

export async function getDayIndex(): Promise<DayRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("entries");
  const db = publicClient();
  if (!db) return [];
  const out: DayRow[] = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries")
      .select("id, month_day, year_start, entry_texts(lang,title)")
      .not("month_day", "is", null).neq("status", "hidden")
      .in("entry_texts.lang", ["ja", "en"])
      .gt("id", after).order("id").limit(1000);
    if (error) throw error;
    const rows = (data ?? []) as { id: string; month_day: string; year_start: number | null; entry_texts: { lang: string; title: string }[] }[];
    for (const r of rows) {
      const t = (l: string) => r.entry_texts.find((x) => x.lang === l)?.title ?? null;
      if (r.year_start !== null) out.push([r.month_day, r.year_start, t("ja"), t("en")]);
    }
    if (rows.length < 1000) return out;
    after = rows[rows.length - 1].id;
  }
}
