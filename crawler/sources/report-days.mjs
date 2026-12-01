// Read-only probe: Wikidata items that recur on a calendar day (P837) and whose label
// (any of the site languages and more) speaks of peace, love, friendship, nonviolence,
// reconciliation … Prints one JSON line per item with its day(s). Writes nothing.
import { getJSON, sleep } from "../lib.mjs";
const WORDS = "peace|love|lover|valentine|friendship|nonviolence|non-violence|reconciliation|tolerance|harmony|coexist|solidarity|kindness|hug|kiss|armistice|truce|disarmament|amor|amour|paz|paix|pace|frieden|liebe|freundschaft|amizade|amistad|amitié|平和|和平|愛|爱|恋|友好|友情|사랑|평화|우정|سلام|حب|صداقة|мир|любв|дружб|shalom|barış|sevgi|dostluk";
const Q = (extra) => `SELECT ?item ?day ?dayLabel (SAMPLE(?l) AS ?label) WHERE {
  ?item wdt:P837 ?day . ${extra}
  ?item rdfs:label ?l . FILTER(REGEX(LCASE(STR(?l)), "${WORDS}"))
  ?day rdfs:label ?dayLabel . FILTER(LANG(?dayLabel)="en")
} GROUP BY ?item ?day ?dayLabel`;
export async function crawl() {
  const r = await getJSON(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(Q(""))}`);
  const out = new Map();
  for (const b of r.results.bindings) {
    const id = b.item.value.split("/").pop();
    const o = out.get(id) ?? { q: id, label: b.label.value, days: [] };
    o.days.push(b.dayLabel.value); out.set(id, o);
  }
  console.log("REPORT\tdays\titems", out.size);
  await sleep(1000);
  // labels in ja/en for the items
  const ids = [...out.keys()];
  for (let i = 0; i < ids.length; i += 50) {
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|claims&languages=ja|en|zh|ko|es|fr|pt|ar&ids=${ids.slice(i, i + 50).join("|")}`);
    for (const [id, e] of Object.entries(j.entities ?? {})) {
      const o = out.get(id);
      o.t = Object.fromEntries(Object.entries(e.labels ?? {}).map(([k, v]) => [k, v.value]));
      o.p31 = (e.claims?.P31 ?? []).map((c) => c.mainsnak?.datavalue?.value?.id).filter(Boolean);
    }
    await sleep(300);
  }
  for (const o of out.values()) console.log("DAY\t" + JSON.stringify(o));
}
