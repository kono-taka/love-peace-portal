// Read-only probe: Wikidata items that recur on a calendar day (P837) and whose label
// (any of the site languages and more) speaks of peace, love, friendship, nonviolence,
// reconciliation … Prints one JSON line per item with its day(s). Writes nothing.
import { db, getJSON, sleep } from "../lib.mjs";
const WORDS = "peace|love|lover|valentine|friendship|nonviolence|non-violence|reconciliation|tolerance|harmony|coexist|solidarity|kindness|hug|kiss|armistice|truce|disarmament|amor|amour|paz|paix|pace|frieden|liebe|freundschaft|amizade|amistad|amitié|平和|和平|愛|爱|恋|友好|友情|사랑|평화|우정|سلام|حب|صداقة|мир|любв|дружб|shalom|barış|sevgi|dostluk";
const Q = (extra) => `SELECT ?item ?day ?dayLabel (SAMPLE(?l) AS ?label) WHERE {
  ?item wdt:P837 ?day . ${extra}
  ?item rdfs:label ?l . FILTER(REGEX(LCASE(STR(?l)), "${WORDS}"))
  ?day rdfs:label ?dayLabel . FILTER(LANG(?dayLabel)="en")
} GROUP BY ?item ?day ?dayLabel`;
async function dated() {
  const rows = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, month_day, date_iso, category, date_kind").not("month_day", "is", null).neq("status", "hidden").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const by = {}, cats = {}, kinds = {};
  for (const r of rows) { by[r.month_day] = (by[r.month_day] ?? 0) + 1; cats[r.category ?? "_"] = (cats[r.category ?? "_"] ?? 0) + 1; kinds[r.date_kind ?? "_"] = (kinds[r.date_kind ?? "_"] ?? 0) + 1; }
  const v = Object.values(by);
  console.log("REPORT\tdated\t" + rows.length, "days=" + v.length, "min=" + Math.min(...v), "max=" + Math.max(...v), JSON.stringify(cats), JSON.stringify(kinds));
  const t = new Map();
  for (let i = 0; i < rows.length; i += 200) {
    const { data } = await db.from("entry_texts").select("entry_id, lang, title").in("entry_id", rows.slice(i, i + 200).map((r) => r.id)).in("lang", ["ja", "en"]);
    for (const x of data ?? []) { if (!t.has(x.entry_id)) t.set(x.entry_id, {}); t.get(x.entry_id)[x.lang] = x.title; }
  }
  for (const r of rows) console.log("DATED\t" + JSON.stringify([r.date_iso, r.category, r.date_kind, t.get(r.id)?.ja ?? null, t.get(r.id)?.en ?? null]));
}
export async function crawl() {
  await dated();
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
