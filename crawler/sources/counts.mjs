// "Humanity's numbers": counts taken from outside sources, stored daily in
// metrics_daily (metric, subject, day, value) so the site can show each figure
// with the date it was taken. Counting does not store the underlying records,
// so even very large sources (e.g. all peace papers) cost almost no space.
import { db, getJSON, UA } from "../lib.mjs";

// Figures read from public web pages. Each entry: where to read, and a pattern whose
// first group is the number. Pages change; a miss is logged and skipped, never guessed.
export const PAGE_FIGURES = [
  { metric: "pax:agreements", url: "https://www.peaceagreements.org/about", re: /([\d,]+)\s+agreements\s+in\s+over/i },
  { metric: "un_peacekeeping:missions_served", url: "https://peacekeeping.un.org/", re: /served in\s+([\d,]+)\s+missions/i },
  { metric: "rotary:peace_fellows", url: "https://www.rotary.org/en/our-programs/peace-fellowships", re: /more than\s+([\d,]+)\s+(?:Rotary\s+)?(?:Peace\s+)?fellows/i },
  // Mayors for Peace: removed 2026-11-30 — the page pattern matched a round "10,000" that is not
  // the member count. Re-add once the exact wording of the member figure is confirmed.
];

async function pageFigure(f) {
  const res = await fetch(f.url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${f.url}`);
  const text = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const m = text.match(f.re);
  if (!m) throw new Error(`pattern not found on ${f.url}`);
  return Number(m[1].replace(/,/g, ""));
}

const TODAY = new Date().toISOString().slice(0, 10);
const OA_FILTER = "title.search:peace|peacebuilding|peacekeeping|peacemaking|nonviolence|nonviolent|pacifism|pacifist";

async function sparqlCount(q) {
  const r = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`);
  return Number(r.results.bindings[0].n.value);
}

export async function crawl(run) {
  const rows = [];
  // Each figure is taken on its own: one source failing (e.g. a 429) skips only that figure.
  const tryPush = async (metric, subject, fn) => {
    try {
      rows.push({ metric, subject, day: TODAY, value: await fn() });
    } catch (e) {
      console.warn(`skip ${metric}/${subject}: ${e.message}`);
    }
  };

  // OpenAlex: total peace-titled works, and works per publication year.
  await tryPush("openalex:peace_works", "*", async () =>
    (await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(OA_FILTER)}&per-page=1&select=id`)).meta.count);
  try {
    const byYear = await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(OA_FILTER)}&group_by=publication_year`);
    for (const g of byYear.group_by ?? []) {
      if (/^-?\d+$/.test(String(g.key))) rows.push({ metric: "openalex:peace_works_by_year", subject: String(g.key), day: TODAY, value: g.count });
    }
  } catch (e) {
    console.warn(`skip openalex:peace_works_by_year: ${e.message}`);
  }
  // Wikidata: Nobel Peace Prize laureates; items whose main subject is peace / love.
  await tryPush("wikidata:nobel_peace_laureates", "*", () => sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P166 wd:Q35637 }"));
  await tryPush("wikidata:subject_peace", "*", () => sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P921 wd:Q454 }"));
  await tryPush("wikidata:subject_love", "*", () => sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P921 wd:Q316 }"));

  // Crossref: scholarly records with peace terms in the title (a second, independent count).
  await tryPush("crossref:peace_title_works", "*", async () =>
    (await getJSON(`https://api.crossref.org/works?query.title=peace&rows=0`)).message["total-results"]);

  // MusicBrainz: works (songs, compositions) whose title contains the word.
  for (const w of ["peace", "love"]) {
    await tryPush("musicbrainz:works_title", w, async () => (await getJSON(`https://musicbrainz.org/ws/2/work?query=work:${w}&fmt=json&limit=1`)).count);
    await new Promise((r) => setTimeout(r, 1100)); // MusicBrainz asks for ≤1 request/second
  }
  // MusicBrainz release groups (singles, albums …) with love/peace in the title, in the same
  // 10 + 10 words as the 歌の川 (scripts/song-river.mjs). "*" counts each title once. This is a
  // stock count added to the top page's trace total, re-counted daily.
  {
    const q = (ws) => `releasegroup:(${ws.map((x) => `"${x}"`).join(" OR ")})`;
    const LOVE = ["love", "愛", "爱", "사랑", "amor", "amour", "liebe", "любовь", "حب", "प्रेम"];
    const PEACE = ["peace", "平和", "和平", "평화", "paz", "paix", "frieden", "мир", "سلام", "शांति"];
    for (const [k, ws] of [["*", [...LOVE, ...PEACE]], ["love", LOVE], ["peace", PEACE]]) {
      await tryPush("musicbrainz:release_groups_title", k, async () => (await getJSON(`https://musicbrainz.org/ws/2/release-group?query=${encodeURIComponent(q(ws))}&fmt=json&limit=1`)).count);
      await new Promise((r) => setTimeout(r, 1100));
    }
  }

  // Libraries, archives and museums (added 2026-12-01, count only: the records are not
  // stored, so very large collections cost no space). Words in the title / catalogue.
  const text = async (u) => { const r = await fetch(u, { headers: { "User-Agent": UA } }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.text(); };
  for (const [w, q] of [["peace", "平和"], ["love", "愛"]]) {
    await tryPush("ndl:books_title", w, async () =>
      Number((await text(`https://ndlsearch.ndl.go.jp/api/opensearch?title=${encodeURIComponent(q)}&cnt=1`)).match(/<openSearch:totalResults>(\d+)/)[1]));
    await tryPush("japansearch:items", w, async () =>
      (await getJSON(`https://jpsearch.go.jp/api/item/search/jps-cross?keyword=${encodeURIComponent(q)}&size=1`)).hit);
  }
  // Japan Search items that may be reused freely, commercial use included (rights facet "com").
  for (const [w, q] of [["peace", "平和"], ["love", "愛"], ["peace_en", "peace"], ["love_en", "love"]]) {
    await tryPush("japansearch:open_items", w, async () => {
      const j = await getJSON(`https://jpsearch.go.jp/api/item/search/jps-cross?keyword=${encodeURIComponent(q)}&size=1`);
      const f = (j.facets ?? []).find((x) => x.key === "rights");
      if (!f) throw new Error("no rights facet");
      return f.counts.com ?? 0;
    });
  }
  // Wikidata: films whose genre is romance film.
  await tryPush("wikidata:romance_films", "*", () => sparqlCount("SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P136 wd:Q1054574 }"));
  for (const w of ["peace", "love"]) {
    await tryPush("openlibrary:books_title", w, async () => (await getJSON(`https://openlibrary.org/search.json?title=${w}&limit=0`)).numFound);
    await tryPush("internetarchive:items_title", w, async () =>
      (await getJSON(`https://archive.org/advancedsearch.php?q=title%3A${w}&rows=0&output=json`)).response.numFound);
    await tryPush("europeana:open_items", w, async () =>
      (await getJSON(`https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=${w}&reusability=open&rows=0`)).totalResults);
    await tryPush("smithsonian:open_access", w, async () =>
      (await getJSON(`https://api.si.edu/openaccess/api/v1.0/search?q=${w}&rows=0&api_key=DEMO_KEY`)).response.rowCount);
    await tryPush("loc:items", w, async () => (await getJSON(`https://www.loc.gov/search/?q=${w}&fo=json&c=1`)).pagination.of);
  }

  // Added 2026-12-03 (たか: 数字は網羅的に). Count only, no rows.
  // OpenStreetMap: map features (streets, squares, buildings …) with these exact names.
  const OSM_NAMES = ["улица Мира", "проспект Мира", "переулок Мира", "площадь Мира", "вулиця Миру", "Friedensstraße", "Friedenstraße", "Straße des Friedens", "Friedensplatz",
    "Rue de la Paix", "Avenue de la Paix", "Place de la Paix", "Rua da Paz", "Calle de la Paz", "Calle La Paz", "Via della Pace", "Piazza della Pace",
    "Peace Street", "Peace Avenue", "Peace Park", "Peace Garden", "Vredestraat", "Vredelaan", "Aleja Pokoju", "Barış Caddesi", "Barış Sokak",
    "和平路", "和平街", "和平大道", "平和通り", "平和通", "平和公園", "평화로", "شارع السلام", "Love Lane", "Lovers Lane"];
  let osmSum = 0, osmOk = 0;
  for (const name of OSM_NAMES) {
    try {
      const j = await getJSON(`https://taginfo.openstreetmap.org/api/4/tag/stats?key=name&value=${encodeURIComponent(name)}`);
      const n = (j.data ?? []).find((d) => d.type === "all")?.count ?? 0;
      rows.push({ metric: "osm:features_named", subject: name, day: TODAY, value: n });
      osmSum += n; osmOk++;
    } catch (e) { console.warn(`skip osm ${name}: ${e.message}`); }
    await new Promise((r) => setTimeout(r, 300));
  }
  if (osmOk === OSM_NAMES.length) rows.push({ metric: "osm:features_named", subject: "*", day: TODAY, value: osmSum });
  // Wikimedia Commons: files depicting symbols of peace and love (P180).
  for (const [subject, q] of [["peace_symbol", "Q65243774"], ["dove", "Q1367208"], ["olive_branch", "Q138550"], ["v_sign", "Q534644"], ["heart", "Q826930"], ["orizuru", "Q3118171"], ["peace_flag", "Q8042899"], ["peace_pole", "Q1456883"]]) {
    await tryPush("commons:files_depicting", subject, async () =>
      (await getJSON(`https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=1&srinfo=totalhits&srprop=&srsearch=haswbstatement%3AP180%3D${q}`)).query.searchinfo.totalhits);
  }
  // Wikidata: items whose English name contains the word (the full total, beyond what is stored).
  for (const w of ["peace", "love"]) {
    await tryPush("wikidata:items_label_en", w, async () =>
      (await getJSON(`https://www.wikidata.org/w/api.php?action=query&format=json&list=search&srnamespace=0&srlimit=1&srinfo=totalhits&srprop=&srsearch=inlabel:${w}@en`)).query.searchinfo.totalhits);
  }
  // Survey datasets that name peace or love (the records themselves come from surveys.mjs).
  await tryPush("dataverse:survey_datasets", "*", async () =>
    (await getJSON(`https://dataverse.harvard.edu/api/search?q=${encodeURIComponent("(peace OR love) AND (survey OR poll OR questionnaire OR attitudes OR opinion)")}&type=dataset&per_page=1`)).data.total_count);

  // GDELT: news articles worldwide (about 65 languages, searched in translation) published
  // in the last 24 hours that mention the word. Interest in the news, day by day.
  // "either" = one query for peace OR love, so an article naming both is counted once.
  for (const [w, q] of [["peace", "peace"], ["love", "love"], ["either", "(peace OR love)"]]) {
    await tryPush("gdelt:news_articles_24h", w, async () => {
      const j = await getJSON(`https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(q)}&mode=timelinevolraw&timespan=24h&format=json`);
      return (j.timeline?.[0]?.data ?? []).reduce((n, x) => n + (x.value ?? 0), 0);
    });
    await new Promise((r) => setTimeout(r, 6000)); // GDELT asks for one request every 5 seconds
  }

  // YouTube: videos uploaded on the previous UTC day with the word in the title
  // (search.list pageInfo.totalResults; 100 quota units per call, 10,000 free per day).
  // The all-time total saturates at 1,000,000, so only one day is counted.
  // Needs YOUTUBE_API_KEY; skipped without it. A value at the cap is not stored.
  if (process.env.YOUTUBE_API_KEY) {
    const end = `${TODAY}T00:00:00Z`;
    const start = `${new Date(Date.parse(end) - 864e5).toISOString().slice(0, 10)}T00:00:00Z`;
    // "*" = love OR peace in one search (たか 2026-11-30: one figure for both), so a title
    // with both words is counted once. The single words are kept for reference.
    for (const [subject, q, re] of [["*", "intitle:love|intitle:peace", /\b(love|peace)/i], ["peace", "intitle:peace", /\bpeace/i], ["love", "intitle:love", /\blove/i]]) {
      await tryPush("youtube:videos_title_day", subject, async () => {
        const r = await getJSON(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=50&q=${encodeURIComponent(q)}&publishedAfter=${start}&publishedBefore=${end}&key=${process.env.YOUTUBE_API_KEY}`);
        const n = r.pageInfo.totalResults;
        // How many of the first results really have the word in the title (a check on what the total counts).
        const titles = (r.items ?? []).map((i) => i.snippet?.title ?? "");
        console.log(`youtube ${subject}: ${titles.filter((t) => re.test(t)).length} of ${titles.length} first results have it in the title`);
        if (n >= 1e6) throw new Error(`totalResults at the cap (${n})`);
        // The estimate moves by about 30% between calls for the same day (たか 2026-11-30:
        // show it rounded, as 約76万本), so only two significant digits are stored.
        const p = 10 ** Math.max(0, Math.floor(Math.log10(n || 1)) - 1);
        console.log(`youtube ${subject}: totalResults ${n}, stored ${Math.round(n / p) * p}`);
        return Math.round(n / p) * p;
      });
    }
  } else console.warn("skip youtube: YOUTUBE_API_KEY not set");

  // Wikipedia: how many language editions have an article on peace / love, and how many
  // times those articles were read yesterday across all languages (interest over time).
  // Pageviews for a day are published some hours after it ends (UTC), so a run shortly after
  // midnight finds nothing for "yesterday". Use the latest day that has data (up to 4 days
  // back), probed on the English article, and never store 0 for a day that is not out yet.
  const pvDay = (back) => new Date(Date.now() - back * 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  const pvOne = async (project, title, day) => {
    const r = await getJSON(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${project}/all-access/user/${title}/daily/${day}/${day}`);
    return r.items?.[0]?.views ?? 0;
  };
  let yesterday = null;
  for (let back = 1; back <= 4 && !yesterday; back++) {
    try { await pvOne("en.wikipedia.org", "Peace", pvDay(back)); yesterday = pvDay(back); } catch { console.log(`pageviews: ${pvDay(back)} not published yet`); }
  }
  for (const [name, qid] of [["peace", "Q454"], ["love", "Q316"]]) {
    try {
      const ent = (await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=sitelinks&ids=${qid}`)).entities[qid];
      const wikis = Object.values(ent.sitelinks ?? {}).filter((l) => /^[a-z_]+wiki$/.test(l.site) && !["commonswiki", "specieswiki", "metawiki", "wikidatawiki"].includes(l.site));
      rows.push({ metric: "wikipedia:language_editions", subject: name, day: TODAY, value: wikis.length });
      if (!yesterday) throw new Error("no published pageviews day in the last 4 days");
      let views = 0, ok = 0, missing = 0;
      for (const l of wikis) {
        const project = `${l.site.replace(/wiki$/, "").replace(/_/g, "-")}.wikipedia.org`;
        const title = encodeURIComponent(l.title.replace(/ /g, "_"));
        try {
          views += await pvOne(project, title, yesterday);
          ok++;
        } catch { missing++; /* article without data that day */ }
        await new Promise((r) => setTimeout(r, 50));
      }
      console.log(`pageviews ${name} ${yesterday}: ${views} views from ${ok} articles (${missing} without data) of ${wikis.length}`);
      if (!ok) throw new Error(`no article had data for ${yesterday}`);
      rows.push({ metric: "wikipedia:pageviews_all_languages", subject: name, day: TODAY, value: views });
    } catch (e) {
      console.warn(`skip wikipedia ${name}: ${e.message}`);
    }
  }

  // This site's own collection, by category (all languages, hidden rows excluded).
  await tryPush("site:entries", "*", async () => {
    const { count, error } = await db.from("entries").select("id", { count: "exact", head: true }).neq("status", "hidden");
    if (error) throw error;
    return count;
  });
  for (const cat of ["research", "history", "thought", "person", "music", "art", "place", "org", "treaty", "day", "words", "symbol", "edu", "sport", "law", "everyday", "survey", "observe"]) {
    await tryPush("site:entries_by_category", cat, async () => {
      const { count, error } = await db.from("entries").select("id", { count: "exact", head: true }).eq("category", cat).neq("status", "hidden");
      if (error) throw error;
      return count;
    });
  }

  for (const f of PAGE_FIGURES) {
    try {
      rows.push({ metric: f.metric, subject: "*", day: TODAY, value: await pageFigure(f) });
    } catch (e) {
      console.warn(`skip ${f.metric}: ${e.message}`);
    }
  }
  for (const r of rows) console.log(`count ${r.metric} ${r.subject} ${r.day} ${r.value}`);
  run.fetched = rows.length;
  const { error } = await db.from("metrics_daily").upsert(rows, { onConflict: "metric,subject,day" });
  if (error) throw error;
  run.inserted = rows.length;
}
