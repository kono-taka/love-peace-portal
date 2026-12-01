// Read-only report: how full each of the 18 categories is, which item types sit in
// "no category", and how many traces candidate new sources would add (and how many of
// those are not in the database yet). Writes nothing. Run: --only report:genres
import { db, getJSON, sleep, UA } from "../lib.mjs";

const CATS = ["research", "history", "thought", "person", "music", "art", "place", "org", "treaty", "day", "words", "symbol", "edu", "sport", "law", "everyday", "survey", "observe"];
const WD = "https://www.wikidata.org/w/api.php";
const PEACE = '(peace OR pacifism OR nonviolence OR reconciliation OR 平和 OR 和平 OR 평화 OR paz OR paix OR Frieden OR سلام)';
const LOVE = '(love OR 愛 OR 爱 OR 사랑 OR amor OR amour OR Liebe OR حب)';

// Wikidata full-text searches. `cat` = where new rows would go.
const SEARCHES = [
  ["history", "events", `haswbstatement:P31=Q1656682 ${PEACE}`],
  ["history", "peace conferences/processes", 'inlabel:"peace conference"@en OR inlabel:"peace process"@en OR inlabel:armistice@en OR inlabel:ceasefire@en OR inlabel:truce@en'],
  ["thought", "deities of love/peace (P2925)", "haswbstatement:P2925=Q316 OR haswbstatement:P2925=Q454"],
  ["thought", "deities (text)", `haswbstatement:P31=Q178885 ${LOVE}`],
  ["thought", "concepts peace", `haswbstatement:P31=Q151885 ${PEACE}`],
  ["place", "monuments peace", `haswbstatement:P31=Q4989906 ${PEACE}`],
  ["place", "memorials peace", `haswbstatement:P31=Q5003624 ${PEACE}`],
  ["place", "museums peace", `haswbstatement:P31=Q33506 ${PEACE}`],
  ["place", "parks peace", `haswbstatement:P31=Q22698 ${PEACE}`],
  ["place", "bridges peace/friendship", `haswbstatement:P31=Q12280 ${PEACE}`],
  ["place", "streets peace", `haswbstatement:P31=Q79007 ${PEACE}`],
  ["place", "sculptures peace", `haswbstatement:P31=Q860861 ${PEACE}`],
  ["org", "awards peace", `haswbstatement:P31=Q618779 ${PEACE}`],
  ["day", "festivals peace/love", `haswbstatement:P31=Q132241 (${PEACE} OR ${LOVE})`],
  ["day", "holidays peace/love", `haswbstatement:P31=Q1197685 (${PEACE} OR ${LOVE})`],
  ["day", "international days", 'inlabel:"international day"@en'],
  ["words", "proverbs", `haswbstatement:P31=Q35102 (${PEACE} OR ${LOVE})`],
  ["symbol", "symbols peace/love", `haswbstatement:P31=Q80071 (${PEACE} OR ${LOVE})`],
  ["edu", "universities/schools peace", `haswbstatement:P31=Q3918 ${PEACE}`],
  ["edu", "children's books love/peace", `haswbstatement:P136=Q131539 (${PEACE} OR ${LOVE})`],
  ["sport", "sport events peace", `haswbstatement:P31=Q16510064 ${PEACE}`],
  ["sport", "Olympic truce etc", 'inlabel:"Olympic truce"@en OR inlabel:"peace race"@en OR inlabel:"peace cup"@en'],
  ["law", "statutes/laws peace", `(haswbstatement:P31=Q820655 OR haswbstatement:P31=Q7748) ${PEACE}`],
  ["law", "UN resolutions peace", `haswbstatement:P31=Q7887 ${PEACE}`],
  ["art", "films love (label)", `haswbstatement:P31=Q11424 ${LOVE}`],
  ["art", "manga/anime love/peace", `(haswbstatement:P31=Q8274 OR haswbstatement:P31=Q1107 OR haswbstatement:P31=Q21198342 OR haswbstatement:P31=Q63952888) (${PEACE} OR ${LOVE})`],
  ["art", "plays/operas love/peace", `(haswbstatement:P31=Q25379 OR haswbstatement:P31=Q1344) (${PEACE} OR ${LOVE})`],
  ["art", "video games love/peace", `haswbstatement:P31=Q7889 (${PEACE} OR ${LOVE})`],
  ["art", "photographs love/peace", `haswbstatement:P31=Q125191 (${PEACE} OR ${LOVE})`],
  ["music", "songs love", `haswbstatement:P31=Q7366 ${LOVE}`],
  ["person", "Nobel Peace nominees (P1411)", "haswbstatement:P1411=Q35637"],
];

// SPARQL counts (exact sets).
const SPARQLS = [
  ["words", "lexemes meaning peace (P5137 Q454)", "SELECT (COUNT(DISTINCT ?l) AS ?n) WHERE { ?l ontolex:sense/wdt:P5137 wd:Q454 }"],
  ["words", "lexemes meaning love (P5137 Q316)", "SELECT (COUNT(DISTINCT ?l) AS ?n) WHERE { ?l ontolex:sense/wdt:P5137 wd:Q316 }"],
  ["words", "languages of those lexemes", "SELECT (COUNT(DISTINCT ?lang) AS ?n) WHERE { ?l ontolex:sense/wdt:P5137 ?q ; dct:language ?lang . VALUES ?q { wd:Q454 wd:Q316 } }"],
  ["art", "romance films (genre)", "SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P136 wd:Q1054574 }"],
  ["art", "romance novels (genre)", "SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P136 wd:Q858330 }"],
  ["music", "genre 'love song'/'anti-war song'/'peace song'", 'SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?g rdfs:label ?l . VALUES ?l { "love song"@en "anti-war song"@en "peace song"@en "protest song"@en } ?i wdt:P136 ?g }'],
  ["person", "recipients of any award labelled peace", 'SELECT (COUNT(DISTINCT ?p) AS ?n) WHERE { ?a wdt:P31/wdt:P279* wd:Q618779 ; rdfs:label ?l . FILTER(LANG(?l)="en" && CONTAINS(LCASE(?l), "peace")) ?p wdt:P166 ?a }'],
  ["place", "twinned cities (P190) pairs", "SELECT (COUNT(*) AS ?n) WHERE { ?a wdt:P190 ?b }"],
  ["org", "UN peacekeeping missions", "SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { ?i wdt:P31/wdt:P279* wd:Q1145276 }"],
];

// Outside databases (no key, free). [cat, name, url, path to the number]
const OUTSIDE = [
  ["art", "Project Gutenberg books 'peace'", "https://gutendex.com/books?search=peace", (j) => j.count],
  ["art", "Project Gutenberg books 'love'", "https://gutendex.com/books?search=love", (j) => j.count],
  ["art", "Open Library titles 'peace'", "https://openlibrary.org/search.json?title=peace&limit=0", (j) => j.numFound],
  ["art", "Open Library titles 'love'", "https://openlibrary.org/search.json?title=love&limit=0", (j) => j.numFound],
  ["art", "Cleveland Museum of Art (CC0) 'peace'", "https://openaccess-api.clevelandart.org/api/artworks/?q=peace&limit=1&cc0=1", (j) => j.info.total],
  ["art", "Cleveland Museum of Art (CC0) 'love'", "https://openaccess-api.clevelandart.org/api/artworks/?q=love&limit=1&cc0=1", (j) => j.info.total],
  ["art", "Art Institute of Chicago 'peace' (public domain)", "https://api.artic.edu/api/v1/artworks/search?q=peace&limit=1&query[term][is_public_domain]=true", (j) => j.pagination.total],
  ["art", "Art Institute of Chicago 'love' (public domain)", "https://api.artic.edu/api/v1/artworks/search?q=love&limit=1&query[term][is_public_domain]=true", (j) => j.pagination.total],
  ["art", "Europeana 'peace' (open reuse)", "https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=peace&reusability=open&rows=0", (j) => j.totalResults],
  ["art", "Europeana 'love' (open reuse)", "https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=love&reusability=open&rows=0", (j) => j.totalResults],
  ["art", "Smithsonian Open Access 'peace'", "https://api.si.edu/openaccess/api/v1.0/search?q=peace&rows=0&api_key=DEMO_KEY", (j) => j.response.rowCount],
  ["history", "Library of Congress 'peace'", "https://www.loc.gov/search/?q=peace&fo=json&c=1", (j) => j.pagination.of],
  ["history", "Internet Archive titles peace", "https://archive.org/advancedsearch.php?q=title%3Apeace&rows=0&output=json", (j) => j.response.numFound],
  ["history", "Internet Archive titles love", "https://archive.org/advancedsearch.php?q=title%3Alove&rows=0&output=json", (j) => j.response.numFound],
  ["art", "NDL 国立国会図書館 書名「平和」", "https://ndlsearch.ndl.go.jp/api/opensearch?title=%E5%B9%B3%E5%92%8C&cnt=1", null, /<openSearch:totalResults>(\d+)/],
  ["art", "NDL 国立国会図書館 書名「愛」", "https://ndlsearch.ndl.go.jp/api/opensearch?title=%E6%84%9B&cnt=1", null, /<openSearch:totalResults>(\d+)/],
  ["art", "ジャパンサーチ「平和」", "https://jpsearch.go.jp/api/item/search/jps-cross?keyword=%E5%B9%B3%E5%92%8C&size=1", (j) => j.hit],
  ["everyday", "Commons files depicting peace (P180 Q454)", "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=haswbstatement%3AP180%3DQ454&srnamespace=6&srlimit=1&srinfo=totalhits&format=json", (j) => j.query.searchinfo.totalhits],
  ["everyday", "Commons files depicting love (P180 Q316)", "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=haswbstatement%3AP180%3DQ316&srnamespace=6&srlimit=1&srinfo=totalhits&format=json", (j) => j.query.searchinfo.totalhits],
  ["everyday", "Commons files depicting hug (Q379)", "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=haswbstatement%3AP180%3DQ379&srnamespace=6&srlimit=1&srinfo=totalhits&format=json", (j) => j.query.searchinfo.totalhits],
  ["everyday", "Commons files depicting handshake (Q3348)", "https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=haswbstatement%3AP180%3DQ3348&srnamespace=6&srlimit=1&srinfo=totalhits&format=json", (j) => j.query.searchinfo.totalhits],
];
// OpenStreetMap place names (taginfo): how many map features are named with these words.
const OSM_WORDS = ["Peace", "Friendship", "Love", "平和", "和平", "Frieden", "Paix", "Paz", "Pace", "Мира", "Dostluk", "Shalom"];

const log = (...a) => console.log("REPORT\t" + a.join("\t"));

async function allWikidataIds() {
  const ids = new Set();
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, wikidata_id").not("wikidata_id", "is", null).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    for (const r of data) ids.add(r.wikidata_id);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  return ids;
}

async function search(query, inDb) {
  let total = null, seen = 0, fresh = 0;
  for (let offset = 0; offset < 10000; ) {
    const r = await getJSON(`${WD}?action=query&format=json&list=search&srnamespace=0&srlimit=500&srprop=&srinfo=totalhits&sroffset=${offset}&srsearch=${encodeURIComponent(query)}`);
    total ??= r.query?.searchinfo?.totalhits ?? 0;
    for (const x of r.query?.search ?? []) { seen++; if (!inDb.has(x.title)) fresh++; }
    if (!r.continue?.sroffset) break;
    offset = r.continue.sroffset;
    await sleep(300);
  }
  return { total, seen, fresh };
}

export async function crawl(run) {
  // 1. The database as it is.
  const { count: total } = await db.from("entries").select("id", { count: "exact", head: true }).neq("status", "hidden");
  log("db", "total(visible)", total);
  for (const c of CATS) {
    const { count } = await db.from("entries").select("id", { count: "exact", head: true }).eq("category", c).neq("status", "hidden");
    log("db", "cat", c, count);
  }
  const { count: none } = await db.from("entries").select("id", { count: "exact", head: true }).is("category", null).neq("status", "hidden");
  log("db", "cat", "(none)", none);
  for (const prefix of ["wikidata:", "wikiquote:", "motto:", "news:", "seed:"]) {
    const { count } = await db.from("entries").select("id", { count: "exact", head: true }).like("source_key", `${prefix}%`);
    log("db", "source", prefix, count);
  }
  // Item types of entries with no category (top 40).
  const types = new Map();
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, raw->types").is("category", null).neq("status", "hidden").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    for (const r of data) for (const t of r.types ?? []) types.set(t, (types.get(t) ?? 0) + 1);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const top = [...types].sort((a, b) => b[1] - a[1]).slice(0, 40);
  const labels = {};
  for (let i = 0; i < top.length; i += 50) {
    const r = await getJSON(`${WD}?action=wbgetentities&format=json&props=labels&languages=en&ids=${top.slice(i, i + 50).map((t) => t[0]).join("|")}`);
    for (const [id, e] of Object.entries(r.entities ?? {})) labels[id] = e.labels?.en?.value ?? "";
  }
  for (const [t, n] of top) log("db", "nocat-type", t, labels[t], n);

  // 2. Candidate sources.
  const inDb = await allWikidataIds();
  log("db", "wikidata ids", inDb.size);
  for (const [cat, name, q] of SEARCHES) {
    try {
      const r = await search(q, inDb);
      log("wd-search", cat, name, r.total, `new~${r.fresh}/${r.seen}`);
    } catch (e) { log("wd-search", cat, name, "ERR " + e.message); }
    await sleep(500);
  }
  for (const [cat, name, q] of SPARQLS) {
    try {
      const r = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(q)}`);
      log("sparql", cat, name, r.results.bindings[0].n.value);
    } catch (e) { log("sparql", cat, name, "ERR " + e.message); }
    await sleep(1000);
  }
  for (const [cat, name, url, pick, re] of OUTSIDE) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      const n = re ? (await res.text()).match(re)?.[1] : pick(await res.json());
      log("outside", cat, name, n);
    } catch (e) { log("outside", cat, name, "ERR " + e.message); }
    await sleep(500);
  }
  for (const w of OSM_WORDS) {
    try {
      const j = await getJSON(`https://taginfo.openstreetmap.org/api/4/search/by_value?query=${encodeURIComponent(w)}&rp=999&page=1`);
      const named = (j.data ?? []).filter((d) => d.key === "name");
      log("osm", w, named.reduce((s, d) => s + d.count_all, 0), named.length + " names", named.slice(0, 6).map((d) => `${d.value}:${d.count_all}`).join(" | "));
    } catch (e) { log("osm", w, "ERR " + e.message); }
    await sleep(500);
  }
}
