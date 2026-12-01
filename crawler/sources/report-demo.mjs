// Read-only: prints a sample of two large candidate sources (romance films on Wikidata,
// open-reuse Europeana objects) as JSON lines, for a demo page. Writes nothing.
import { getJSON, sleep } from "../lib.mjs";

const out = (kind, o) => console.log("DEMO\t" + kind + "\t" + JSON.stringify(o));

export async function crawl() {
  if (process.env.DEMO_THUMBS !== "0") await thumbs();

  const q = `SELECT ?i ?ja ?en ?y ?img WHERE { ?i wdt:P136 wd:Q1054574 . OPTIONAL { ?i rdfs:label ?ja FILTER(LANG(?ja)="ja") } OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?i wdt:P577 ?d BIND(YEAR(?d) AS ?y) } OPTIONAL { ?i wdt:P18 ?img } }`;
  const r = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`);
  const films = new Map();
  for (const b of r.results.bindings) {
    const id = b.i.value.split("/").pop();
    const f = films.get(id) ?? { id, ja: b.ja?.value, en: b.en?.value, y: null, img: b.img?.value };
    const y = b.y ? Number(b.y.value) : null;
    if (y && (!f.y || y < f.y)) f.y = y;
    films.set(id, f);
  }
  const all = [...films.values()];
  const years = {};
  for (const f of all) if (f.y) years[f.y] = (years[f.y] ?? 0) + 1;
  out("films-total", { n: all.length, withImage: all.filter((f) => f.img).length, years });
  for (const f of all.filter((f) => f.en || f.ja).sort(() => Math.random() - 0.5).slice(0, 400)) out("film", f);
  for (const w of ["peace", "love"]) {
    for (let start = 1; start <= 201; start += 100) {
      const j = await getJSON(`https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=${w}&reusability=open&media=true&thumbnail=true&rows=100&start=${start}&profile=standard`);
      if (start === 1) out("eu-total", { w, n: j.totalResults });
      for (const it of j.items ?? []) out("eu", { w, title: it.title?.[0], year: it.year?.[0], thumb: it.edmPreview?.[0], provider: it.dataProvider?.[0], country: undefined, type: it.type, rights: it.rights?.[0], link: it.guid });
      await sleep(500);
    }
  }
}

// Small thumbnails as base64 (demo pages cannot load images from other hosts).
async function thumbs() {
  for (const [w, n] of [["peace", 70], ["love", 110]]) {
    const j = await getJSON(`https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=${w}&reusability=open&media=true&thumbnail=true&type=IMAGE&rows=${n}&start=1&profile=standard`);
    for (const it of j.items ?? []) {
      const u = it.edmPreview?.[0];
      if (!u) continue;
      try {
        const r = await fetch(u.replace(/size=w\d+/, "") + "&size=w200");
        if (!r.ok) continue;
        const b = Buffer.from(await r.arrayBuffer());
        if (b.length > 40000) continue;
        out("thumb", { w, title: it.title?.[0], year: it.year?.[0], provider: it.dataProvider?.[0], rights: it.rights?.[0], link: it.guid?.split("?")[0], mime: r.headers.get("content-type"), b64: b.toString("base64") });
      } catch {}
    }
  }
}
