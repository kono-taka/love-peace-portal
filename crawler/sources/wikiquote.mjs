// Wikiquote theme pages → one entry per quotation (category "words").
// A theme page lists quotations as top-level bullets, each with a nested bullet
// naming the speaker and source. Only quotations with a source line are kept,
// so every entry can be traced back to who said it and where.
// Text from Wikiquote is CC BY-SA; the page URL is stored as the source for attribution.
//
// Add more pages (and languages) here — this list is meant to keep growing.
import crypto from "node:crypto";
import { parse } from "node-html-parser";
import { getJSON, sleep, upsertMany } from "../lib.mjs";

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

const SKIP_SECTIONS = /see also|external links|references|関連項目|外部リンク|voir aussi|véase también|ver também|参见|같이 보기|انظر أيضا/i;
const clean = (s) => s.replace(/\[\d+\]/g, "").replace(/\s+/g, " ").trim();

function yearOf(line) {
  const m = line.match(/\b(1\d{3}|20\d{2}|[1-9]\d{2})\b/); // first plausible year in the source line
  return m ? parseInt(m[1], 10) : null;
}

function extract(html) {
  const root = parse(html);
  const out = [];
  let skipping = false;
  const body = root.querySelector(".mw-parser-output") ?? root;
  for (const node of body.childNodes) {
    const tag = node.rawTagName?.toLowerCase();
    if (/^h[2-4]$/.test(tag ?? "") || node.classList?.contains("mw-heading")) {
      skipping = SKIP_SECTIONS.test(node.text);
      continue;
    }
    if (skipping || tag !== "ul") continue;
    for (const li of node.childNodes.filter((n) => n.rawTagName?.toLowerCase() === "li")) {
      const nested = li.querySelector("ul");
      if (!nested) continue; // no source line → not traceable, skip
      const sourceLine = clean(nested.querySelector("li")?.text ?? "");
      nested.remove();
      const quote = clean(li.text);
      if (quote.length < 8 || quote.length > 1200 || !sourceLine) continue;
      const speaker = clean(sourceLine.split(/[,，、(（]/)[0]);
      out.push({ quote, sourceLine, speaker, year: yearOf(sourceLine) });
    }
  }
  return out;
}

export async function crawl(run) {
  for (const [lang, pages] of Object.entries(PAGES)) {
    for (const page of pages) {
      const api = `https://${lang}.wikiquote.org/w/api.php?action=parse&format=json&prop=text&redirects=1&page=${encodeURIComponent(page)}`;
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
      for (const q of extract(j.parse.text["*"])) {
        run.fetched++;
        const hash = crypto.createHash("sha1").update(`${lang}\n${q.quote}`).digest("hex").slice(0, 16);
        batch.push({
          source_key: `wikiquote:${lang}:${hash}`,
          media: "text",
          category: "words",
          year_start: q.year,
          date_iso: q.year ? String(q.year) : null,
          date_kind: q.year ? "said_or_published" : null,
          approx: true,
          raw: { kind: "quote", speaker: q.speaker, source_line: q.sourceLine, page: title, lang },
          texts: [{ lang, title: q.quote, summary: q.sourceLine, is_original: true }],
          sources: [{ url: pageUrl, title: `Wikiquote: ${title}`, publisher: "Wikiquote (CC BY-SA 4.0)", kind: "reference", method: "crawler:wikiquote" }],
        });
      }
      await upsertMany(run, batch);
      await sleep(1000);
    }
  }
}

export { extract }; // for tests
