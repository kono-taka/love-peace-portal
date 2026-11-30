// Temporary dry run of the Wikiquote extractor on the live pages: logs what would
// be stored (counts, quotations with Wikiquote's original text, a sample of the
// rest). Writes nothing. Run with --only probe:wikiquote.
import { getJSON, sleep } from "../lib.mjs";
import { PAGES, extract, extractTemplates } from "./wikiquote.mjs";

export async function crawl() {
  let total = 0, withOrig = 0;
  for (const [lang, pages] of Object.entries(PAGES)) {
    for (const page of pages) {
      const j = await getJSON(`https://${lang}.wikiquote.org/w/api.php?action=parse&format=json&prop=text|wikitext&redirects=1&page=${encodeURIComponent(page)}`);
      if (j.error) { console.log(`== ${lang}:${page} error`); continue; }
      const found = [...extract(j.parse.text["*"], lang), ...extractTemplates(j.parse.wikitext["*"])];
      const orig = found.filter((q) => q.original);
      total += found.length; withOrig += orig.filter((q) => q.originalLang && q.originalLang !== lang).length;
      console.log(`\n== ${lang}:${page} ${found.length} quotations, ${orig.length} with original`);
      const show = lang === "en" ? found.filter((_, i) => i % 60 === 0) : [...orig, ...found.filter((q) => !q.original).filter((_, i) => i % 6 === 0)];
      for (const q of show.slice(0, 40)) console.log(`- ${q.quote.slice(0, 90)} | ${q.speaker} | ${q.year ?? ""} | ${q.sourceLine.slice(0, 60)}${q.original ? ` | [${q.originalLang}] ${q.original.slice(0, 70)}` : ""}`);
      await sleep(800);
    }
  }
  console.log(`\nTOTAL ${total} quotations, ${withOrig} stored with the original text`);
}
