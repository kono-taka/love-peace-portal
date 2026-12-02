import { gunzipSync } from "node:zlib";
import type { SupabaseClient } from "@supabase/supabase-js";

type Select = ReturnType<ReturnType<SupabaseClient["from"]>["select"]>;

// Reads every matching entry, 1000 rows per request, keyed on id. The ids are random
// UUIDs (so the order carries no meaning); they are split into 16 ranges by their first
// hex digit and the ranges are read side by side, so a cold read of the whole table is a
// few round trips instead of one request after another (~70 for the whole database).
// `filter` adds conditions to each page's query. Rows come back in id order.
const HEX = "0123456789abcdef";

// A database read that fails now and then under load (cold starts after a deploy, many
// pages opened at once) is tried again twice before the request gives up with a 500;
// 2026-12-01 the dictionary, quotes, treaties and chronology answered 500 that way.
export async function retry<T>(read: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await read();
    } catch (e) {
      if (i >= tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 400 * 3 ** i));
    }
  }
}
export async function pageEntries<T extends { id: string }>(
  db: SupabaseClient,
  columns: string,
  filter: (q: Select) => Select,
): Promise<T[]> {
  const part = async (i: number) => {
    const out: T[] = [];
    let after = `${HEX[i]}0000000-0000-0000-0000-000000000000`;
    const before = i < 15 ? `${HEX[i + 1]}0000000-0000-0000-0000-000000000000` : null;
    let first = true;
    for (;;) {
      let q = filter(db.from("entries").select(columns));
      q = first ? q.gte("id", after) : q.gt("id", after);
      if (before) q = q.lt("id", before);
      const rows = await retry(async () => {
        const { data, error } = await q.order("id").limit(1000);
        if (error) throw error;
        return (data ?? []) as unknown as T[];
      });
      out.push(...rows);
      if (rows.length < 1000) return out;
      after = rows[rows.length - 1].id;
      first = false;
    }
  };
  return (await Promise.all(HEX.split("").map((_, i) => part(i)))).flat();
}

export const cached = { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" };

// A public file in Supabase Storage, as text (the crawler and the workflows write them
// gzipped; Storage may hand the file back already decompressed — gzip data starts with 1f 8b).
// null when there is no database URL, the file is missing, or it does not come within `ms`.
export async function storageText(path: string, ms = 15000): Promise<string | null> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  try {
    const res = await fetch(`${base}/storage/v1/object/public/${path}`, { cache: "no-store", signal: AbortSignal.timeout(ms) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf).toString("utf8") : buf.toString("utf8");
  } catch {
    return null;
  }
}

// A database read that still failed: 503 with the database's error code, never cached, so
// the next request tries again and the sweep (scripts/check-site.mjs) can see why.
export function dbFailed(e: unknown) {
  const x = e as { code?: string; message?: string };
  console.error("database read failed", x?.code, x?.message);
  return Response.json({ error: "database", code: x?.code ?? null, message: String(x?.message ?? e).slice(0, 200) }, { status: 503 });
}

// Titles the lists read: Japanese and English, and the original-language text when a trace
// has neither (たか 2026-12-02: a trace named only in Arabic is shown in Arabic, on every
// site language). Use as the filter on an `entry_texts(lang,title)` embed.
export const titleLangs = (q: Select) => q.or("lang.in.(ja,en),is_original.is.true", { referencedTable: "entry_texts" });

// [ja title | null, English title, else the title in another language | null]
export function titlePair(texts: { lang: string; title: string }[] | undefined): [string | null, string | null] {
  const t = (l: string) => texts?.find((x) => x.lang === l)?.title ?? null;
  return [t("ja"), t("en") ?? texts?.find((x) => x.lang !== "ja")?.title ?? null];
}
