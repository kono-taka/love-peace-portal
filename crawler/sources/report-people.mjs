// Read-only report: how many distinct people (or other agents) the visible Wikidata
// records name through creator-type properties. Writes nothing.
import { db, getJSON, sleep } from "../lib.mjs";

const PROPS = { P50: "author", P86: "composer", P676: "lyricist", P175: "performer", P170: "creator", P57: "director", P112: "founder", P1346: "winner", P710: "participant" };

// Wikidata rate-limits when other crawls run at the same time: wait and retry.
async function wd(url) {
  for (let i = 0; ; i++) {
    try { return await getJSON(url); } catch (e) {
      if (i >= 6 || !/^429/.test(e.message)) throw e;
      await sleep(60000);
    }
  }
}

export async function crawl(run) {
  const rows = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, wikidata_id, category").not("wikidata_id", "is", null)
      .neq("status", "hidden").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const inDb = new Set(rows.map((r) => r.wikidata_id));
  const per = Object.fromEntries(Object.keys(PROPS).map((p) => [p, new Set()]));
  const all = new Set();
  let recordsWith = 0;
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    const j = await wd(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${batch.map((r) => r.wikidata_id).join("|")}`);
    for (const r of batch) {
      run.fetched++;
      const c = j.entities?.[r.wikidata_id]?.claims ?? {};
      let any = false;
      for (const p of Object.keys(PROPS)) for (const s of c[p] ?? []) {
        const q = s.mainsnak?.datavalue?.value?.id;
        if (q) { per[p].add(q); all.add(q); any = true; }
      }
      if (any) recordsWith++;
    }
    await sleep(600);
  }
  // Which of the named items are humans (P31 Q5)? Sample up to 2,000 to estimate.
  const sample = [...all].slice(0, 2000);
  let humans = 0;
  for (let i = 0; i < sample.length; i += 50) {
    const j = await wd(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${sample.slice(i, i + 50).join("|")}`);
    for (const e of Object.values(j.entities ?? {})) if ((e.claims?.P31 ?? []).some((c) => c.mainsnak?.datavalue?.value?.id === "Q5")) humans++;
    await sleep(600);
  }
  const { data: sp } = await db.from("entries").select("raw").like("source_key", "wikiquote:%").limit(5000);
  const speakers = new Set((sp ?? []).map((x) => x.raw?.speaker).filter(Boolean));
  const { count: persons } = await db.from("entries").select("id", { count: "exact", head: true }).eq("category", "person").neq("status", "hidden");
  console.log(`report: visible person records=${persons} distinct quote speakers=${speakers.size}`);
  console.log(`report: records scanned=${rows.length} records naming someone=${recordsWith}`);
  console.log(`report: per property ${Object.entries(per).map(([p, s]) => `${PROPS[p]}(${p})=${s.size}`).join(" ")}`);
  console.log(`report: distinct named items=${all.size}, already records here=${[...all].filter((q) => inDb.has(q)).length}, humans in sample ${humans}/${sample.length}`);
}
