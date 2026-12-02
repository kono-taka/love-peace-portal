import { connection, type NextRequest } from "next/server";
import { publicClient } from "@/lib/supabase";
import { pageEntries, cached, storageText } from "@/lib/page-all";

// Names of people in the collection, for the credits roll: {total, page, pages, names:[[label, lang]]}.
//   * records whose category is "person": the name in the person's own language when
//     Wikidata gives one (raw.native, from P1559), otherwise English, otherwise any site language;
//   * speakers of collected quotations (as written on the quotation's page);
//   * people (humans) named by records as author, composer, performer, director, cast, signatory …
//     (table `people`, crawler/sources/people.mjs), in their own language when known;
//   * authors of the counted peace-titled scholarly works (OpenAlex; a list in Storage written
//     by crawler/sources/people-openalex.mjs).
// Distinct by label. Order is by record id (random UUIDs) — never ranked. The names come in
// pages of PER_PAGE; the names page reads every page.
export const maxDuration = 120;
const PER_PAGE = 60000;

// A quotation's "speaker" on Wikiquote theme pages is sometimes its source rather than a person:
// a book title 《…》, a Bible verse "1 John 4:20", "1991 interview in …". Those are not names.
// Leading marks ("~Greta Thunberg", "** …") are dropped first.
const NOT_A_NAME = /^[《〈「『"“'(\[\d]|\d+:\d+|\binterview\b|^Song of Solomon$/i;
const speakerName = (s: string) => {
  const l = s.replace(/^[~*\-–—\s]+/, "").trim();
  return l && !NOT_A_NAME.test(l) ? l : undefined;
};

export async function GET(req: NextRequest) {
  await connection();
  const db = publicClient();
  if (!db) return Response.json({ total: 0, names: [] }, { status: 503 });
  // The reads are independent: run them side by side.
  const peopleP = pageEntries<{ id: string; native: { text?: string; lang?: string } | null; entry_texts: { lang: string; title: string }[] }>(
    db, "id, native:raw->native, entry_texts(lang,title)", (q) => q.eq("category", "person"));
  const speakersP = pageEntries<{ id: string; speaker: string | null; lang: string | null }>(
    db, "id, speaker:raw->>speaker, lang:raw->>lang", (q) => q.like("source_key", "wikiquote:%"));
  // `people` may not exist yet (before its migration); then it is simply left out.
  const namedP = (async () => {
    const out: { label: string; lang: string | null }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("people").select("label, lang").order("qid").range(from, from + 999);
      if (error || !data) break;
      out.push(...data);
      if (data.length < 1000) break;
    }
    return out;
  })();
  const authorsP = storageText("people/openalex/latest.json.gz").then((t) => {
    try { return t ? ((JSON.parse(t).authors ?? []) as [string, string][]).map((a) => a[1]) : []; } catch { return []; }
  });
  const [people, speakers, named, authors] = await Promise.all([peopleP, speakersP, namedP, authorsP]);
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
    if (p.native?.text) add(p.native.text, p.native.lang);
    else add(t?.title, t?.lang);
  }
  for (const s of speakers) add(s.speaker ? speakerName(s.speaker) : undefined, s.lang ?? undefined);
  for (const p of named) add(p.label, p.lang ?? undefined);
  for (const a of authors) add(a, "und");
  const pages = Math.max(1, Math.ceil(names.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1));
  return Response.json({ total: names.length, page, pages, names: names.slice((page - 1) * PER_PAGE, page * PER_PAGE) }, { headers: cached });
}
