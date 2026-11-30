// Temporary: print how non-English Wikiquote theme pages lay out a quotation
// (translation, original text, source), to read Wikiquote's own translations.
// Logs only; writes nothing. Run with --only probe:wikiquote.
import { parse } from "node-html-parser";
import { getJSON, sleep } from "../lib.mjs";
import { PAGES } from "./wikiquote.mjs";

const t = (s) => s.replace(/\s+/g, " ").trim().slice(0, 160);
function dump(li, depth) {
  const kids = li.childNodes.filter((n) => ["ul", "dl"].includes(n.rawTagName?.toLowerCase()));
  const own = li.childNodes.filter((n) => !kids.includes(n)).map((n) => n.text).join("");
  console.log(`${"  ".repeat(depth)}- [${li.rawTagName}${li.classNames ? "." + li.classNames : ""}] ${t(own)}`);
  for (const k of kids) for (const c of k.childNodes.filter((n) => ["li", "dd"].includes(n.rawTagName?.toLowerCase()))) dump(c, depth + 1);
}
export async function crawl() {
  for (const [lang, pages] of Object.entries(PAGES)) {
    if (lang === "en") continue;
    for (const page of pages) {
      const j = await getJSON(`https://${lang}.wikiquote.org/w/api.php?action=parse&format=json&prop=text|wikitext&redirects=1&page=${encodeURIComponent(page)}`);
      if (j.error) { console.log(`== ${lang}:${page} error`); continue; }
      console.log(`\n== ${lang}:${page}`);
      const wt = j.parse.wikitext["*"];
      const at = wt.search(/\n[*{]/);
      console.log("-- wikitext:\n" + wt.slice(at, at + 1800));
      const body = parse(j.parse.text["*"]).querySelector(".mw-parser-output");
      let n = 0;
      console.log("-- html:");
      for (const node of body.childNodes) {
        const tag = node.rawTagName?.toLowerCase();
        if (/^h[2-4]$/.test(tag ?? "") || node.classList?.contains("mw-heading")) { console.log(`# ${t(node.text)}`); continue; }
        if (tag === "ul") for (const li of node.childNodes.filter((x) => x.rawTagName?.toLowerCase() === "li")) { if (n++ < 8) dump(li, 0); }
        else if (tag === "div" || tag === "table" || tag === "dl") { if (n++ < 8) console.log(`[${tag}.${node.classNames}] ${t(node.text)}`); }
      }
      await sleep(1000);
    }
  }
}
