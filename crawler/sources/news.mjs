// What is happening now: news items whose headline names peace or love, collected
// daily. Each item is stored as a record of its headline, date and link only —
// never the article text — like a link in a bibliography.
// Selection is purely by words in the headline (per language below), the same rule
// for every item; nothing is chosen by judgement.
//   * UN News (news.un.org) RSS, all topics, in the site languages it publishes.
//   * ReliefWeb (UN OCHA) reports API, title search; needs an approved appname
//     (RELIEFWEB_APPNAME). Without one the source is skipped.
import crypto from "node:crypto";
import { getJSON, sleep, upsertMany, UA } from "../lib.mjs";

// Headline words per language. Arabic and Chinese are written to avoid common
// false matches (إسلام "Islam" contains سلام; سحب "withdraw" contains حب).
export const TERMS = {
  en: /\b(peace\w*|lov(e|es|ed|ers?|ing)|reconcil\w+|non-?violen\w*|ceasefire|truce)\b/i,
  fr: /\b(paix|amour|réconcili\w+|non-violence|cessez-le-feu|trêve)\b/i,
  es: /\b(paz|amor|reconcilia\w+|no violencia|alto el fuego|tregua)\b/i,
  pt: /\b(paz|amor|reconcilia\w+|não violência|cessar-fogo|trégua)\b/i,
  ar: /(^|[\s«"(،:])(و?ال|و|ب|ل)?(سلام|حب|مصالحة)(?=$|[\s»")،.:])|وقف إطلاق النار|هدنة/,
  zh: /和平|和解|停火|休战|爱心|愛心|仁爱|博爱|愛情|爱情/,
};
const UN_NEWS_LANGS = ["en", "fr", "es", "ar", "zh", "pt"];

const tag = (xml, t) => {
  const m = xml.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, "i"));
  return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim() : null;
};
export function parseRss(xml) {
  return [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map((m) => ({
    title: tag(m[0], "title"), link: tag(m[0], "link"), date: tag(m[0], "pubDate"),
  })).filter((x) => x.title && x.link);
}

function record({ key, lang, title, url, day, publisher, method, feed }) {
  return {
    source_key: key,
    media: "text",
    category: "observe",
    year_start: Number(day.slice(0, 4)),
    date_iso: day,
    date_kind: "published",
    approx: false,
    raw: { kind: "news", feed },
    texts: [{ lang, title: title.slice(0, 500), summary: null, is_original: true }],
    sources: [{ url, title: title.slice(0, 300), publisher, kind: "original", method }],
  };
}
const hash = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 16);

async function unNews(run) {
  const out = [];
  for (const lang of UN_NEWS_LANGS) {
    const feed = `https://news.un.org/feed/subscribe/${lang}/news/all/rss.xml`;
    let xml;
    try {
      const res = await fetch(feed, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(String(res.status));
      xml = await res.text();
    } catch (e) { console.warn(`skip UN News ${lang}: ${e.message}`); continue; }
    for (const it of parseRss(xml)) {
      run.fetched++;
      if (!TERMS[lang].test(it.title)) continue;
      const d = new Date(it.date ?? "");
      if (isNaN(d)) continue;
      out.push(record({ key: `unnews:${lang}:${hash(it.link)}`, lang, title: it.title, url: it.link, day: d.toISOString().slice(0, 10), publisher: "UN News", method: "crawler:unnews", feed }));
    }
    await sleep(1000);
  }
  return out;
}

async function reliefWeb(run, mode) {
  const app = process.env.RELIEFWEB_APPNAME;
  if (!app) { console.warn("skip ReliefWeb: RELIEFWEB_APPNAME not set"); return []; }
  const since = new Date(Date.now() - (mode === "full" ? 365 : 3) * 864e5).toISOString();
  const out = [];
  for (let offset = 0; ; offset += 500) {
    const body = {
      query: { value: "peace OR peacebuilding OR reconciliation OR nonviolence OR ceasefire OR paix OR paz", fields: ["title"] },
      filter: { field: "date.created", value: { from: since } },
      fields: { include: ["title", "url_alias", "url", "date.created", "language.code", "source.shortname"] },
      sort: ["date.created:desc"], limit: 500, offset,
    };
    const j = await getJSON(`https://api.reliefweb.int/v2/reports?appname=${encodeURIComponent(app)}`, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" } });
    for (const r of j.data ?? []) {
      run.fetched++;
      const f = r.fields;
      const lang = f.language?.[0]?.code;
      if (!TERMS[lang]?.test(f.title)) continue;
      const url = f.url_alias ?? f.url;
      out.push(record({ key: `reliefweb:${r.id}`, lang, title: f.title, url, day: f.date.created.slice(0, 10), publisher: `ReliefWeb / ${f.source?.[0]?.shortname ?? ""}`.replace(/ \/ $/, ""), method: "crawler:reliefweb", feed: "reliefweb" }));
    }
    if ((j.data ?? []).length < 500) return out;
    await sleep(1000);
  }
}

export async function crawl(run, _key, { mode } = {}) {
  const rows = [...(await unNews(run))];
  try { rows.push(...(await reliefWeb(run, mode))); } catch (e) { console.warn(`skip ReliefWeb: ${e.message}`); }
  await upsertMany(run, rows);
}
