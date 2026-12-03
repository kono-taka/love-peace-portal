// Surveys and polls (世論・意識調査, たか 2026-12-03): published survey datasets whose
// title or description names peace or love. Each one is stored as a record of its title,
// year and link only, like a bibliography entry; the data itself stays at the archive.
//   * Harvard Dataverse (search API, no key)
//   * Zenodo (records API, datasets only)
//   * World Bank Microdata Library and UNHCR Microdata Library (NADA catalog API; every
//     entry there is a survey or census)
import { getJSON, sleep, upsertMany } from "../lib.mjs";

const Q = "(peace OR love) AND (survey OR poll OR questionnaire OR attitudes OR opinion)";
const MAX = 3000; // per archive per run

function record({ key, title, year, url, publisher, lang = "en", summary = null }) {
  const y = Number(String(year ?? "").slice(0, 4));
  return {
    source_key: key,
    media: "text",
    category: "survey",
    year_start: y > 1000 && y <= new Date().getUTCFullYear() ? y : null,
    date_iso: null,
    approx: false,
    raw: { kind: "survey" },
    texts: [{ lang, title: String(title).slice(0, 500), summary: summary ? String(summary).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 400) : null, is_original: true }],
    sources: [{ url, title: String(title).slice(0, 300), publisher, kind: "dataset", method: "crawler:surveys" }],
  };
}

async function dataverse(run) {
  const rows = [];
  for (let start = 0; start < MAX; start += 100) {
    const j = await getJSON(`https://dataverse.harvard.edu/api/search?q=${encodeURIComponent(Q)}&type=dataset&per_page=100&start=${start}`);
    for (const it of j.data?.items ?? []) {
      run.fetched++;
      if (!it.global_id || !it.name) continue;
      rows.push(record({ key: `dataverse:${it.global_id}`, title: it.name, year: it.published_at, url: it.url ?? `https://dataverse.harvard.edu/dataset.xhtml?persistentId=${it.global_id}`, publisher: "Harvard Dataverse", summary: it.description }));
    }
    if ((j.data?.items ?? []).length < 100) break;
    await sleep(500);
  }
  return rows;
}

async function zenodo(run) {
  const rows = [];
  // Zenodo answers 400 to anonymous pages over 25 rows, and its default operator is OR,
  // so each pair is searched on its own with both words required (+).
  for (const q of ["+peace +survey", "+love +survey", "+peace +questionnaire", "+love +questionnaire", "+peace +poll", "+peace +attitudes"])
  for (let page = 1; page * 25 <= MAX; page++) {
    const j = await getJSON(`https://zenodo.org/api/records?q=${encodeURIComponent(q)}&type=dataset&size=25&page=${page}`);
    const hits = j.hits?.hits ?? [];
    for (const it of hits) {
      run.fetched++;
      const m = it.metadata ?? {};
      if (!m.title) continue;
      rows.push(record({ key: `zenodo:${it.id}`, title: m.title, year: m.publication_date, url: it.links?.html ?? `https://zenodo.org/records/${it.id}`, publisher: "Zenodo", summary: m.description }));
    }
    if (hits.length < 25) break;
    await sleep(1000);
  }
  return rows;
}

async function nada(run, host, name, prefix) {
  const rows = [];
  for (const sk of ["peace", "love"]) {
    for (let page = 1; page * 100 <= MAX; page++) {
      const j = await getJSON(`https://${host}/index.php/api/catalog/search?sk=${sk}&ps=100&page=${page}`);
      const list = j.result?.rows ?? [];
      for (const it of list) {
        run.fetched++;
        if (!it.id || !it.title) continue;
        rows.push(record({ key: `${prefix}:${it.idno ?? it.id}`, title: it.title, year: it.year_start ?? it.year_end, url: `https://${host}/index.php/catalog/${it.id}`, publisher: name }));
      }
      if (list.length < 100) break;
      await sleep(500);
    }
  }
  return rows;
}

// Read-only check (report:surveys): prints what would be stored.
export async function dryRun(run) { return crawl(run, { dry: true }); }

export async function crawl(run, opts = {}) {
  for (const [name, fn] of [
    ["dataverse", () => dataverse(run)],
    ["zenodo", () => zenodo(run)],
    ["worldbank", () => nada(run, "microdata.worldbank.org", "World Bank Microdata Library", "wbmicrodata")],
    ["unhcr", () => nada(run, "microdata.unhcr.org", "UNHCR Microdata Library", "unhcrmicrodata")],
  ]) {
    try {
      const rows = await fn();
      if (opts.dry) {
        const years = rows.filter((r) => r.year_start).length;
        console.log(`DRY ${name}: ${rows.length} rows, ${years} with a year, ${new Set(rows.map((r) => r.source_key)).size} distinct`);
        for (const r of rows.slice(0, 4)) console.log(`DRY ${name} sample ${r.source_key} | ${r.year_start} | ${r.texts[0].title.slice(0, 90)} | ${r.sources[0].url}`);
        continue;
      }
      await upsertMany(run, rows);
      console.log(`surveys ${name}: ${rows.length}`);
    } catch (e) {
      console.warn(`skip surveys ${name}: ${e.message}`);
    }
  }
}
