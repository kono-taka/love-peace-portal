// Wikiquote theme pages → one entry per quotation (category "words").
// A theme page lists quotations as top-level bullets, each with a nested bullet
// naming the speaker and source. Only quotations with a source line are kept,
// so every entry can be traced back to who said it and where.
// Text from Wikiquote is CC BY-SA; the page URL is stored as the source for attribution.
//
// Add more pages (and languages) here — this list is meant to keep growing.
import crypto from "node:crypto";
import { parse } from "node-html-parser";
import { db, getJSON, sleep, upsertMany } from "../lib.mjs";

export const PAGES = {
  en: ["Peace", "Love", "Nonviolence", "Pacifism", "Forgiveness", "Kindness", "Compassion", "Reconciliation"],
  ja: ["平和", "愛"],
  fr: ["Paix", "Amour"],
  es: ["Paz", "Amor"],
  pt: ["Paz", "Amor"],
  zh: ["和平", "爱"],
  ko: ["평화", "사랑"],
  ar: ["سلام", "حب"],
};

const SKIP_SECTIONS = /see also|external links|references|関連項目|外部リンク|voir aussi|véase también|ver também|参见|参考文献|같이 보기|انظر أيضا|مراجع|وصلات خارجية/i;
const clean = (s) => s.replace(/\[\d+\]/g, "").replace(/\s+/g, " ").trim();
const tagOf = (n) => n.rawTagName?.toLowerCase() ?? "";

// Year from a source line. Only unambiguous forms count, so that chapter, verse,
// page or issue numbers (e.g. "Psalm 122:7") are never read as years:
//   * a four-digit year 1000–2099 not part of "n:n" and not after psalm/chapter/p./no./vol.
//   * any year written with an era marker (AD/CE, BC/BCE → astronomical year).
// Anything else is left without a date rather than guessed.
function yearOf(line) {
  let m = line.match(/\b(\d{1,4})\s*(?:BCE|BC|B\.C\.E?\.?)(?![a-z])/i);
  if (m) return 1 - parseInt(m[1], 10);
  m = line.match(/\b(?:AD|A\.D\.)\s*(\d{1,4})\b/) ?? line.match(/\b(\d{1,4})\s*(?:AD|CE|A\.D\.|C\.E\.)(?![a-z])/);
  if (m) return parseInt(m[1], 10);
  for (const x of line.matchAll(/(?<![\d:.,])\b(1\d{3}|20\d{2})\b(?![:\d])/g)) {
    const before = line.slice(0, x.index);
    if (/(psalms?|chapter|ch\.|chap\.|verse|line|p\.|pp\.|page|no\.|vol\.|issue|§)\s*$/i.test(before)) continue;
    return parseInt(x[1], 10);
  }
  return null;
}

// Language of a quotation's original text, only when it is clear. Script decides
// for non-Latin text; for Latin text, common function words must point to one
// language. Otherwise null, and the original is kept only in raw.
const WORDS = {
  en: "the and of to is in that it not be are for with you we love peace war have but all",
  de: "der die das und ist nicht ich ein eine zu den von mit sich auf liebe frieden krieg",
  fr: "le la les et est des une un que qui pas dans pour ne il nous vous paix amour guerre",
  es: "el la los las y es que de una un no por con para se paz amor guerra",
  it: "il la le e è che di una un non per con della pace amore guerra",
  pt: "o a os as e é que de uma um não por com para se paz amor guerra",
  la: "et est in non ad cum quod sed ut pacem bello pax amor qui",
  tr: "ve bir bu da de için ile sulh barış sevgi",
};
const WORDSETS = Object.fromEntries(Object.entries(WORDS).map(([k, v]) => [k, new Set(v.split(" "))]));
export function guessLang(text) {
  if (/[぀-ヿ]/.test(text)) return "ja";
  if (/[가-힯]/.test(text)) return "ko";
  if (/[一-鿿]/.test(text)) return "zh";
  if (/[Ѐ-ӿ]/.test(text)) return "ru";
  if (/[Ͱ-Ͽ]/.test(text)) return "el";
  if (/[֐-׿]/.test(text)) return "he";
  if (/[؀-ۿ]/.test(text)) return "ar";
  if (/[ğış]/i.test(text) && /\b(ve|bir|sulh|cihanda|yurtta)\b/i.test(text)) return "tr";
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const score = Object.entries(WORDSETS).map(([k, set]) => [k, words.filter((w) => set.has(w)).length]).sort((a, b) => b[1] - a[1]);
  const [[best, n], [, n2]] = score;
  return n >= 2 && n >= n2 * 1.5 ? best : null;
}
const isForeignScript = (text, lang) => {
  const g = guessLang(text);
  if (!g) return /^[\p{Script=Latin}\d\s\p{P}]+$/u.test(text) && ["ja", "zh", "ko", "ar"].includes(lang);
  return g !== lang && !(lang === "ja" && g === "zh") && !(lang === "zh" && g === "ja");
};
const unquote = (s) => {
  const m = s.match(/^\s*["“„«「『]([^"”“»」』]+)["”“»」』]/);
  return clean(m ? m[1] : s.replace(/^(原文|原話|Original|Texto original)\s*[:：]\s*/i, ""));
};
// "quotation --speaker『work』", "quotation ——唐·王维《相思》", "quotation - name"
const INLINE = /^(.{4,}?[^\s-])\s*(?:-{2,}|—{1,2}-?|―{1,2}|\s-\s?|(?<=[。．.!！?？」』])\s*-)\s*([^-—―\s].{0,150})$/;
const speakerOf = (line) => {
  const l = line.replace(/^[唐宋汉漢晉晋元明清南北朝春秋战国戰國]+[·・]/, "");
  const first = clean(l.replace(/^[-—―\s]+/, "").split(/[,，、،;；(（『《〈「«:：]/)[0]).replace(/[.。]$/, "");
  return first || clean(l.split(/[;；]/)[0]);
};

// One quotation per top-level bullet. The speaker and source come from a nested
// bullet or follow the quotation on the same line after a dash. A nested line in
// another language than the page (marked 原文, or in another script) is Wikiquote's
// own record of the original text; the page's text is then its translation.
function fromList(li, lang) {
  const lists = li.childNodes.filter((n) => ["ul", "dl"].includes(tagOf(n)));
  const subs = lists.flatMap((l) => l.childNodes.filter((n) => ["li", "dd"].includes(tagOf(n)))).map((n) => clean(n.text)).filter(Boolean);
  // Same text as before this change for bullets that were already collected, so
  // their source_key stays the same.
  const firstUl = li.querySelector("ul");
  let key = null;
  if (lang === "en" && !firstUl) return null; // English pages: unchanged rule, a nested bullet is the source
  if (firstUl) { firstUl.remove(); key = clean(li.text); }
  for (const l of lists) l.remove();
  let quote = clean(li.text);
  let original = null;
  const bracket = quote.match(/^(.*?[»”"」.!?。])\s*\[([^\]]{8,})\]$/);
  if (bracket && guessLang(bracket[2]) !== lang) { quote = bracket[1]; original = clean(bracket[2]); }
  // Only CJK and Arabic pages: there a nested line in Latin script cannot be a
  // source line in the page's language. On Latin-script pages a nested line is the source.
  const origSub = subs.find((s) => /^(原文|原話|Original)\s*[:：]/i.test(s) || (["ja", "zh", "ko", "ar"].includes(lang) && isForeignScript(unquote(s), lang)));
  if (!original && origSub) original = unquote(origSub);
  const rest = subs.filter((s) => s !== origSub);
  let sourceLine = rest[0] ?? "";
  if (["ja", "zh", "ko", "ar"].includes(lang)) {
    const m = quote.match(INLINE);
    if (m) { quote = m[1]; sourceLine = clean([m[2], ...rest].join("; ")); }
  }
  if (quote.length < 8 || quote.length > 1200 || !sourceLine) return null;
  if (original === quote) original = null;
  return { key: key ?? quote, quote, sourceLine, speaker: lang === "en" ? clean(sourceLine.split(/[,，、(（]/)[0]) : speakerOf(sourceLine), year: yearOf(sourceLine), original, originalLang: original ? guessLang(original) : null };
}

function extract(html, lang = "en") {
  const root = parse(html);
  const out = [];
  let skipping = false;
  const body = root.querySelector(".mw-parser-output") ?? root;
  for (const node of body.childNodes) {
    const tag = tagOf(node);
    if (/^h[2-4]$/.test(tag) || node.classList?.contains("mw-heading")) {
      skipping = SKIP_SECTIONS.test(node.text);
      continue;
    }
    if (skipping || tag !== "ul") continue;
    for (const li of node.childNodes.filter((n) => tagOf(n) === "li")) {
      const q = fromList(li, lang);
      if (q) out.push(q);
    }
  }
  return out;
}

// Template-based pages (pt {{Citação temática}}, fr {{citation}} + {{Réf …}}):
// read from the wikitext, where author, work, date and the original text
// (original=, idioma=/langue=) are separate fields.
function templates(wt) {
  const out = [];
  for (let i = wt.indexOf("{{"); i >= 0; i = wt.indexOf("{{", i + 2)) {
    let depth = 0, j = i;
    for (; j < wt.length - 1; j++) {
      if (wt[j] === "{" && wt[j + 1] === "{") { depth++; j++; }
      else if (wt[j] === "}" && wt[j + 1] === "}") { depth--; j++; if (!depth) break; }
    }
    const body = wt.slice(i + 2, j - 1);
    const parts = [];
    let d = 0, sq = 0, cur = "";
    for (const ch of body) {
      if (ch === "{") d++; else if (ch === "}") d--; else if (ch === "[") sq++; else if (ch === "]") sq--;
      if (ch === "|" && !d && !sq) { parts.push(cur); cur = ""; } else cur += ch;
    }
    parts.push(cur);
    const name = parts.shift().trim().toLowerCase();
    const args = {};
    parts.forEach((p, k) => { const m = p.match(/^\s*([\wçãõéêáíóú]+)\s*=([\s\S]*)$/i); args[m ? m[1].toLowerCase() : String(k + 1)] = m ? m[2] : p; });
    out.push({ name, args, at: i });
    i = j - 1;
  }
  return out;
}
const plain = (s = "") => clean(s
  .replace(/<ref[^>]*\/>/g, "").replace(/<ref[\s\S]*?<\/ref>/g, "")
  .replace(/\{\{lang\|[^|}]+\|([^}]*)\}\}/gi, "$1").replace(/\{\{[^{}]*\}\}/g, "")
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\S+\s([^\]]*)\]/g, "$1")
  .replace(/'{2,}/g, "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""));

function extractTemplates(wt) {
  const out = [];
  const ts = templates(wt);
  const skipAt = [...wt.matchAll(/^==+\s*(.+?)\s*==+\s*$/gm)].map((m) => [m.index, SKIP_SECTIONS.test(m[1])]);
  const skipped = (at) => skipAt.filter(([x]) => x < at).at(-1)?.[1] ?? false;
  ts.forEach((t, k) => {
    if (!/^(citação temática|citação|citation)$/.test(t.name) || skipped(t.at)) return;
    const a = t.args;
    const quote = plain(a["citação"] ?? a.citation ?? a["1"]);
    if (quote.length < 8 || quote.length > 1200) return;
    const ref = t.name === "citation" ? ts.slice(k + 1).find((x, n, arr) => /^réf /.test(x.name) && !arr.slice(0, n).some((y) => y.name === "citation")) : null;
    const r = ref?.args ?? {};
    const speaker = plain(a.autor ?? a.auteur ?? r.auteur ?? "");
    const fields = [speaker, plain(a.obra ?? r.titre ?? ""), plain(a["localização"] ?? (r.page ? `p. ${r.page}` : "")), plain(a.data ?? r["année"] ?? r.date ?? "")].filter(Boolean);
    if (!speaker && fields.length < 2) return; // no traceable source
    const original = a.original ? plain(a.original) : null;
    const given = (a.idioma ?? a.langue ?? "").trim().toLowerCase().slice(0, 5);
    out.push({ key: quote, quote, sourceLine: fields.join(", "), speaker: speaker || null, year: yearOf(fields.slice(1).join(" ")),
      original, originalLang: original ? (/^[a-z]{2,3}$/.test(given) ? given : guessLang(original)) : null });
  });
  return out;
}

// Original texts can be in languages the site has no interface for (de, la, it …).
// entry_texts.lang references languages, so add those as disabled rows, named in
// their own language. Existing rows are left as they are.
const known = new Set();
async function ensureLanguages(codes) {
  const add = [...new Set(codes)].filter((c) => c && !known.has(c));
  if (!add.length) return;
  const rows = add.map((code) => {
    let name = code;
    try { name = new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code; } catch { /* keep the code */ }
    return { code, native_name: name, dir: ["ar", "he", "fa", "ur"].includes(code) ? "rtl" : "ltr", sort_order: 100, enabled: false };
  });
  const { error } = await db.from("languages").upsert(rows, { onConflict: "code", ignoreDuplicates: true });
  if (error) throw error;
  for (const c of add) known.add(c);
}

export async function crawl(run) {
  for (const [lang, pages] of Object.entries(PAGES)) {
    for (const page of pages) {
      const api = `https://${lang}.wikiquote.org/w/api.php?action=parse&format=json&prop=text|wikitext&redirects=1&page=${encodeURIComponent(page)}`;
      let j;
      try {
        j = await getJSON(api);
      } catch (e) {
        console.warn(`skip ${lang}:${page} (${e.message})`);
        continue;
      }
      if (j.error) { console.warn(`skip ${lang}:${page} (${j.error.code})`); continue; }
      const title = j.parse.title;
      const pageUrl = `https://${lang}.wikiquote.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
      const batch = [];
      const found = [...extract(j.parse.text["*"], lang), ...extractTemplates(j.parse.wikitext["*"])];
      let withOriginal = 0;
      for (const q of found) {
        run.fetched++;
        const hash = crypto.createHash("sha1").update(`${lang}\n${q.key}`).digest("hex").slice(0, 16);
        // Wikiquote gives the original text: that is the original, and the page's
        // text is a published (human) translation of it.
        const orig = q.original && q.originalLang && q.originalLang !== lang;
        if (orig) withOriginal++;
        batch.push({
          source_key: `wikiquote:${lang}:${hash}`,
          media: "text",
          category: "words",
          year_start: q.year,
          date_iso: q.year ? String(q.year) : null,
          date_kind: q.year ? "said_or_published" : null,
          approx: true,
          raw: { kind: "quote", speaker: q.speaker, source_line: q.sourceLine, page: title, lang, ...(q.original ? { original_text: q.original, original_lang: q.originalLang } : {}) },
          texts: orig
            ? [{ lang: q.originalLang, title: q.original, summary: q.sourceLine, is_original: true },
               { lang, title: q.quote, summary: q.sourceLine, is_original: false, translated_by: "human" }]
            : [{ lang, title: q.quote, summary: q.sourceLine, is_original: true }],
          sources: [{ url: pageUrl, title: `Wikiquote: ${title}`, publisher: "Wikiquote (CC BY-SA 4.0)", kind: "reference", method: "crawler:wikiquote" }],
        });
      }
      console.log(`wikiquote ${lang}:${title} ${batch.length} quotations, ${withOriginal} with the original text`);
      await ensureLanguages(batch.flatMap((b) => b.texts.map((t) => t.lang)));
      await upsertMany(run, batch);
      await sleep(1000);
    }
  }
}

export { extract, extractTemplates, yearOf }; // for tests
