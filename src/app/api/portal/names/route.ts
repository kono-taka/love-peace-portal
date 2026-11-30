import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached } from "@/lib/page-all";

// Names of people in the collection, for the credits roll: {total, page, pages, names:[[label, lang]]}.
//   * records whose category is "person": the name in the person's own language when
//     Wikidata gives one (raw.native, from P1559), otherwise English, otherwise any site language;
//   * speakers of collected quotations (as written on the quotation's page);
//   * people (humans) named by records as author, composer, performer, director … (table
//     `people`, crawler/sources/people.mjs), in their own language when known.
// Distinct by label. Order is by record id (random UUIDs) — never ranked.
export const maxDuration = 120;
const PER_PAGE = 30000;
export async function GET(req: NextRequest) {
  await connection();
  const db = publicClient();
  if (!db) return Response.json({ total: 0, names: [] }, { status: 503 });
  const people = await pageEntries<{ id: string; raw: { native?: { text: string; lang: string } } | null; entry_texts: { lang: string; title: string }[] }>(
    db, "id, raw, entry_texts(lang,title)", (q) => q.eq("category", "person"));
  const speakers = await pageEntries<{ id: string; raw: { speaker?: string; lang?: string } | null }>(
    db, "id, raw", (q) => q.like("source_key", "wikiquote:%"));
  const seen = new Set<string>();
  const names: [string, string][] = [];
  const add = (label: string | undefined, lang: string | undefined) => {
    const l = label?.trim();
    if (!l || l.length > 120 || seen.has(l)) return;
    seen.add(l);
    names.push([l, lang ?? "und"]);
  };
  for (const p of people) {
    const t = p.entry_texts.find((x) => x.lang === "en") ?? p.entry_texts[0];
    if (p.raw?.native?.text) add(p.raw.native.text, p.raw.native.lang);
    else add(t?.title, t?.lang);
  }
  for (const s of speakers) add(s.raw?.speaker, s.raw?.lang);
  // `people` may not exist yet (before its migration); then it is simply left out.
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("people").select("label, lang").order("qid").range(from, from + 999);
    if (error || !data) break;
    for (const p of data) add(p.label, p.lang);
    if (data.length < 1000) break;
  }
  const pages = Math.max(1, Math.ceil(names.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1));
  return Response.json({ total: names.length, page, pages, names: names.slice((page - 1) * PER_PAGE, page * PER_PAGE) }, { headers: cached });
}
