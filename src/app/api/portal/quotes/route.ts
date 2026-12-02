import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached } from "@/lib/page-all";

// Collected quotations, in their original language, with a translation into ?lang
// when one is stored (entry_texts in that language; translated_by tells its origin).
// [{text, olang, tr, tr_src, by, year, src}] in record-id order (random UUIDs).
export const maxDuration = 120;
export async function GET(req: NextRequest) {
  await connection();
  const raw = req.nextUrl.searchParams.get("lang") ?? "";
  const lang = /^[a-z]{2,3}$/.test(raw) ? raw : "";
  const db = publicClient();
  if (!db) return Response.json([], { status: 503 });
  const rows = await pageEntries<{ id: string; year_start: number | null; speaker: string | null; entry_texts: { lang: string; title: string; is_original: boolean; translated_by: string | null }[]; sources: { url: string }[] }>(
    db, "id, year_start, speaker:raw->>speaker, entry_texts(lang,title,is_original,translated_by), sources(url)", (q) => q.like("source_key", "wikiquote:%")
      // Only the original and the asked language (all 8+ languages made lang=pt take over 2 minutes).
      .or(lang ? `is_original.is.true,lang.eq.${lang}` : "is_original.is.true", { referencedTable: "entry_texts" }));
  const out = rows.flatMap((r) => {
    const o = r.entry_texts.find((t) => t.is_original) ?? r.entry_texts[0];
    if (!o) return [];
    const t = lang && lang !== o.lang ? r.entry_texts.find((x) => x.lang === lang && !x.is_original) : undefined;
    return [{
      text: o.title, olang: o.lang,
      tr: t?.title ?? null, tr_src: t ? (t.translated_by === "machine" ? "machine" : "wikiquote") : null,
      by: r.speaker ?? null, year: r.year_start, src: r.sources[0]?.url ?? null,
    }];
  });
  return Response.json(out, { headers: cached });
}
