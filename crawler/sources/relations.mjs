// Relations between entries, read from Wikidata statements. Only facts stated on
// Wikidata; nothing is inferred from text and nothing is weighted.
//   Direct: A's statement names B, and B is also an entry here.
//     influenced_by (P737), participant (P710 on events / P1344 on participants),
//     award (P166), creator (P50, P170, P86, P175, P162, P57), notable_work (P800),
//     part_of (P361), location (P276).
//   Shared: A and B name the same item (which need not be an entry here). Each such
//     group is linked as a chain in time order (oldest → next), not all pairs, so a
//     large group does not swamp the network.
//     same_creator (P50, P170, P86, P175, P162, P57), same_place (P276 — a specific
//     place, never a country or region), same_award (P166), same_event (P1344).
// source_url is the Wikidata page of the item holding the statement.
import { db, getJSON, sleep } from "../lib.mjs";

const DIRECT = {
  P737: "influenced_by", P710: "participant", P1344: "participant", P166: "award",
  P50: "creator", P170: "creator", P86: "creator", P175: "creator", P162: "creator", P57: "creator",
  P800: "notable_work", P361: "part_of", P276: "location",
};
const SHARED = {
  P50: "same_creator", P170: "same_creator", P86: "same_creator", P175: "same_creator", P162: "same_creator", P57: "same_creator",
  P276: "same_place", P166: "same_award", P1344: "same_event",
};
const PROPS = [...new Set([...Object.keys(DIRECT), ...Object.keys(SHARED)])];

async function allEntries() {
  const out = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, wikidata_id, year_start")
      .not("wikidata_id", "is", null).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
    after = data[data.length - 1].id;
  }
}

export async function crawl(run, _key, { limit } = {}) {
  // Needs every entry and its statements, new ones included: weekly.
  if (!run.refresh) { console.log("relations: only on refresh nights"); return; }
  let entries = await allEntries();
  const byQ = new Map(entries.map((e) => [e.wikidata_id, e]));
  if (limit) entries = entries.slice(0, limit);
  const rels = new Map(); // "from|to|kind" -> row
  const add = (a, b, kind, q) => {
    if (a.id === b.id) return;
    rels.set(`${a.id}|${b.id}|${kind}`, { from_id: a.id, to_id: b.id, kind, source_url: `https://www.wikidata.org/wiki/${q}` });
  };
  const groups = new Map(); // "kind|Q" -> [entry]
  for (let i = 0; i < entries.length; i += 50) {
    const batch = entries.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${batch.map((e) => e.wikidata_id).join("|")}`);
    for (const e of batch) {
      run.fetched++;
      const claims = j.entities?.[e.wikidata_id]?.claims ?? {};
      for (const p of PROPS) {
        for (const c of claims[p] ?? []) {
          if (c.rank === "deprecated") continue;
          const t = c.mainsnak?.datavalue?.value?.id;
          if (!t) continue;
          const other = byQ.get(t);
          if (DIRECT[p] && other) add(e, other, DIRECT[p], e.wikidata_id);
          if (SHARED[p]) {
            const k = `${SHARED[p]}|${t}`;
            const g = groups.get(k) ?? groups.set(k, []).get(k);
            if (!g.includes(e)) g.push(e);
          }
        }
      }
    }
    await sleep(200);
  }
  for (const [k, g] of groups) {
    if (g.length < 2) continue;
    const [kind, q] = k.split("|");
    g.sort((a, b) => (a.year_start ?? 1e9) - (b.year_start ?? 1e9) || a.id.localeCompare(b.id));
    for (let i = 1; i < g.length; i++) add(g[i - 1], g[i], kind, q);
  }
  const rows = [...rels.values()];
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from("relations").upsert(rows.slice(i, i + 500), { onConflict: "from_id,to_id,kind" });
    if (error) throw error;
  }
  run.inserted = rows.length;
  console.log(`relations: ${rows.length} (${[...new Set(rows.map((r) => r.kind))].map((k) => `${k}=${rows.filter((r) => r.kind === k).length}`).join(" ")})`);
}
