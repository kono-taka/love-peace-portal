// Read-only probe (2026-12-03): where more symbols, places, organisations, surveys and
// events could come from, and whether the existing label searches hit the 10,000 cap.
import { getJSON, sleep, UA } from "../lib.mjs";
import { SEARCH_SOURCES, LANGS } from "./wikidata.mjs";

const WD = "https://www.wikidata.org/w/api.php";
const log = (...a) => console.log("MORE\t" + a.join("\t"));
const PEACE = "(peace OR pacifism OR nonviolence OR reconciliation OR 平和 OR 和平 OR 평화 OR paz OR paix OR Frieden OR pace OR мир OR سلام)";
const LOVE = "(love OR 愛 OR 爱 OR 사랑 OR amor OR amour OR Liebe OR amore OR любовь OR حب)";
const hits = async (q) => (await getJSON(`${WD}?action=query&format=json&list=search&srnamespace=0&srlimit=1&srinfo=totalhits&srprop=&srsearch=${encodeURIComponent(q)}`)).query.searchinfo.totalhits;
const commonsHits = async (q) => (await getJSON(`https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=1&srinfo=totalhits&srprop=&srsearch=${encodeURIComponent(q)}`)).query.searchinfo.totalhits;
async function qid(label) {
  const r = await getJSON(`${WD}?action=wbsearchentities&format=json&language=en&type=item&limit=1&search=${encodeURIComponent(label)}`);
  return r.search?.[0] ? [r.search[0].id, r.search[0].label, r.search[0].description] : null;
}
const safe = async (name, fn) => { try { log(...[].concat(name), await fn()); } catch (e) { log(...[].concat(name), "ERR " + e.message.slice(0, 120)); } await sleep(400); };

// Share of a search's first 500 items that have a label in a site language (others are skipped today).
async function siteLangShare(q) {
  const r = await getJSON(`${WD}?action=query&format=json&list=search&srnamespace=0&srlimit=500&srprop=&srsearch=${encodeURIComponent(q)}`);
  const ids = r.query.search.map((x) => x.title);
  let ok = 0, n = 0;
  for (let i = 0; i < ids.length; i += 50) {
    const e = await getJSON(`${WD}?action=wbgetentities&format=json&props=labels&languages=${LANGS.join("|")}&ids=${ids.slice(i, i + 50).join("|")}`);
    for (const x of Object.values(e.entities ?? {})) { n++; if (Object.keys(x.labels ?? {}).length) ok++; }
    await sleep(200);
  }
  return `${ok}/${n} have a site-language label`;
}

export async function crawl() {
  // 1. Existing searches: total vs the 10,000 the search API returns.
  for (const [k, s] of Object.entries(SEARCH_SOURCES)) await safe(["cap", k], async () => { const n = await hits(s.query); return `${n}${n > 10000 ? " CAPPED(lost " + (n - 10000) + ")" : ""}`; });

  // 2. More languages.
  const NEW = { it: ["pace", "amore"], nl: ["vrede", "liefde"], pl: ["pokój", "miłość"], tr: ["barış", "aşk", "sevgi"], sv: ["fred", "kärlek"], he: ["שלום", "אהבה"], fa: ["صلح", "عشق"], id: ["damai", "cinta"], vi: ["hòa bình", "tình yêu"], th: ["สันติภาพ", "ความรัก"], sw: ["amani", "upendo"], uk: ["мир", "любов"], el: ["ειρήνη", "αγάπη"], la: ["pax", "amor"], eo: ["paco", "amo"], bn: ["শান্তি", "ভালোবাসা"], ur: ["امن", "محبت"] };
  for (const [lang, ws] of Object.entries(NEW)) for (const w of ws) {
    await safe(["lang", lang, w], async () => { const q = `inlabel:${w}@${lang}`; const n = await hits(q); return `${n}\t${n ? await siteLangShare(q) : ""}`; });
  }

  // 3. Symbols: items and Commons files depicting each symbol.
  for (const s of ["peace symbol", "doves as symbols", "olive branch", "V sign", "heart symbol", "origami crane", "white poppy", "peace flag", "rainbow flag", "Peace Pole", "Japanese peace bell", "white dove"]) {
    await safe(["symbol", s], async () => {
      const q = await qid(s); if (!q) return "no item";
      const wd = await hits(`haswbstatement:P180=${q[0]}`); const cm = await commonsHits(`haswbstatement:P180=${q[0]}`);
      return `${q[0]} (${q[1]}: ${q[2] ?? ""})\twikidata depicts ${wd}\tcommons files ${cm}`;
    });
  }

  // 4. Places.
  await safe(["place", "named after peace (P138=Q454)"], () => hits("haswbstatement:P138=Q454"));
  await safe(["place", "named after love (P138=Q316)"], () => hits("haswbstatement:P138=Q316"));
  for (const t of ["Q41176 building", "Q811979 architectural-structure", "Q16970 church", "Q44539 temple", "Q39614 cemetery", "Q12518 tower", "Q55488 railway-station", "Q532 village", "Q486972 human-settlement", "Q15324 body-of-water", "Q8502 mountain", "Q23397 lake", "Q22746 urban-park", "Q1107656 garden", "Q3947 house", "Q27686 hotel", "Q483110 stadium"]) {
    const [id, name] = t.split(" ");
    await safe(["place", name], () => hits(`haswbstatement:P31=${id} ${PEACE}`));
  }
  for (const w of ["Frieden", "Peace", "Мира", "Paix", "Pace", "Paz", "Vrede", "Pokoju", "Barış", "平和", "和平", "Shalom", "Love", "Amor", "Liebe"]) {
    await safe(["osm-name", w], async () => {
      const j = await getJSON(`https://taginfo.openstreetmap.org/api/4/key/values?key=name&query=${encodeURIComponent(w)}&rp=100&page=1&sortname=count&sortorder=desc`);
      return `${j.total} distinct names\ttop: ${(j.data ?? []).slice(0, 4).map((d) => d.value + ":" + d.count).join(" | ")}\tsum(top100)=${(j.data ?? []).reduce((s, d) => s + d.count, 0)}`;
    });
  }

  // 5. Organisations.
  await safe(["org", "field of work peace (P101=Q454)"], () => hits("haswbstatement:P101=Q454"));
  for (const s of ["peace movement", "peacebuilding", "pacifism", "nonviolence", "humanitarian aid"]) {
    await safe(["org", "field/instance " + s], async () => { const q = await qid(s); return q ? `${q[0]}\tfield ${await hits(`haswbstatement:P101=${q[0]}`)}\tinstance ${await hits(`haswbstatement:P31=${q[0]}`)}` : "no item"; });
  }
  for (const t of ["Q163740 nonprofit", "Q79913 NGO", "Q43229 organization", "Q484652 international-org", "Q7278 political-party", "Q31855 research-institute", "Q157031 foundation", "Q15911314 association", "Q1530022 religious-org", "Q48204 voluntary-association"]) {
    const [id, name] = t.split(" ");
    await safe(["org", name, "peace"], () => hits(`haswbstatement:P31=${id} ${PEACE}`));
  }
  await safe(["org", "Mayors for Peace members (P463)"], async () => { const q = await qid("Mayors for Peace"); return q ? `${q[0]}\t${await hits(`haswbstatement:P463=${q[0]}`)}` : "no item"; });

  // 6. Surveys and polls.
  for (const [name, url, pick] of [
    ["Harvard Dataverse datasets 'peace'", "https://dataverse.harvard.edu/api/search?q=peace&type=dataset&per_page=1", (j) => j.data.total_count],
    ["Harvard Dataverse 'peace survey'", "https://dataverse.harvard.edu/api/search?q=peace%20AND%20survey&type=dataset&per_page=1", (j) => j.data.total_count],
    ["Zenodo datasets 'peace'", "https://zenodo.org/api/records?q=peace&type=dataset&size=1", (j) => j.hits.total],
    ["Zenodo 'peace survey'", "https://zenodo.org/api/records?q=peace%20AND%20survey&size=1", (j) => j.hits.total],
    ["World Bank microdata 'peace'", "https://microdata.worldbank.org/index.php/api/catalog/search?sk=peace&ps=1", (j) => j.result.found],
    ["UNHCR microdata 'peace'", "https://microdata.unhcr.org/index.php/api/catalog/search?sk=peace&ps=1", (j) => j.result.found],
    ["data.europa.eu 'peace'", "https://data.europa.eu/api/hub/search/search?q=peace&filter=dataset&limit=1", (j) => j.result.count],
  ]) await safe(["survey", name], async () => { const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } }); if (!r.ok) throw new Error(String(r.status)); return pick(await r.json()); });
  for (const s of ["opinion poll", "survey", "public opinion"]) await safe(["survey", "wikidata " + s], async () => { const q = await qid(s); return q ? `${q[0]}\t${await hits(`haswbstatement:P31=${q[0]} ${PEACE}`)} peace\t${await hits(`haswbstatement:P31=${q[0]} ${LOVE}`)} love` : "no item"; });

  // 7. Events.
  for (const s of ["protest", "demonstration", "peace conference", "academic conference", "summit meeting", "concert", "march", "peace walk", "vigil", "music festival", "exhibition", "sports competition", "ceasefire", "armistice", "peace process", "peace talks"]) {
    await safe(["event", s], async () => { const q = await qid(s); if (!q) return "no item"; return `${q[0]} (${q[1]})\tinstances ${await hits(`haswbstatement:P31=${q[0]}`)}\twith peace/love words ${await hits(`haswbstatement:P31=${q[0]} (${PEACE} OR ${LOVE})`)}`; });
  }
}
