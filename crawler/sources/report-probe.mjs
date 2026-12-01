// Read-only probe for new top-page sections: Wiktionary translation counts for
// "peace"/"love"/"hello", OpenAlex works per year, treaty/org year ranges. Writes nothing.
import { db, getJSON } from "../lib.mjs";
const log = (...a) => console.log("REPORT\t" + a.join("\t"));

export async function crawl() {
  for (const w of ["peace", "love", "hello", "thank you", "friendship"]) {
    try {
      const pages = [w, `${w}/translations`];
      let langs = new Set(), words = 0;
      for (const p of pages) {
        const j = await getJSON(`https://en.wiktionary.org/w/api.php?action=parse&format=json&prop=wikitext&page=${encodeURIComponent(p)}`).catch(() => null);
        const t = j?.parse?.wikitext?.["*"] ?? "";
        for (const m of t.matchAll(/\{\{t\+?\|([a-z-]+)\|([^|}]+)/g)) { langs.add(m[1]); words++; }
      }
      log("wiktionary", w, `langs=${langs.size}`, `words=${words}`);
    } catch (e) { log("wiktionary", w, "ERR " + e.message); }
  }
  for (const q of ["peace", "love"]) {
    try {
      const j = await getJSON(`https://api.openalex.org/works?filter=title.search:${q}&group_by=publication_year&per_page=200`);
      const g = (j.group_by ?? []).map((x) => [+x.key, x.count]).sort((a, b) => a[0] - b[0]);
      log("openalex", q, `total=${j.meta?.count}`, `years=${g.length}`, g.filter(([y]) => y % 10 === 0 || y >= 2020).map(([y, n]) => `${y}:${n}`).join(" "));
    } catch (e) { log("openalex", q, "ERR " + e.message); }
  }
  for (const [y0, y1] of [[1900, 1909], [1950, 1959], [2000, 2009], [2020, 2025]]) {
    try {
      const r = await fetch(`https://ndlsearch.ndl.go.jp/api/opensearch?title=%E5%B9%B3%E5%92%8C&from=${y0}&until=${y1}&cnt=1`);
      log("ndl", `平和 ${y0}-${y1}`, (await r.text()).match(/<openSearch:totalResults>(\d+)/)?.[1]);
    } catch (e) { log("ndl", y0, "ERR " + e.message); }
  }
  for (const c of ["treaty", "org", "edu", "day"]) {
    const { data } = await db.from("entries").select("year_start").eq("category", c).neq("status", "hidden").not("year_start", "is", null).order("year_start").limit(5000);
    const ys = (data ?? []).map((r) => r.year_start);
    const dec = {}; for (const y of ys) { const d = Math.floor(y / 100) * 100; dec[d] = (dec[d] ?? 0) + 1; }
    log("years", c, ys.length, `min=${ys[0]} max=${ys.at(-1)}`, Object.entries(dec).map(([d, n]) => `${d}s:${n}`).join(" "));
  }
}
