import type { SupabaseClient } from "@supabase/supabase-js";

// Reads every matching entry, 1000 rows per request, keyed on id (random UUIDs, so the
// order carries no meaning). `filter` adds conditions to each page's query.
export async function pageEntries<T extends { id: string }>(
  db: SupabaseClient,
  columns: string,
  filter: (q: ReturnType<ReturnType<SupabaseClient["from"]>["select"]>) => ReturnType<ReturnType<SupabaseClient["from"]>["select"]>,
): Promise<T[]> {
  const out: T[] = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await filter(db.from("entries").select(columns)).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    const rows = (data ?? []) as unknown as T[];
    out.push(...rows);
    if (rows.length < 1000) return out;
    after = rows[rows.length - 1].id;
  }
}

export const cached = { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" };
