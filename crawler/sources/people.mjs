// People named by collected records, for the names roll (たか 2026-11-30: 人だけ加える; 2026-12-02 more roles).
// Reads every visible Wikidata record's creator-type statements, keeps the named items
// that are humans (P31 Q5), and stores one row per person in `people`:
// name in their own language (P1559) when Wikidata has it, else English, else any label.
// A full scan is ~1,000 Wikidata requests, so incremental runs repeat it weekly.
import { db, getJSON, sleep } from "../lib.mjs";

const ROLES = {
  P50: "author", P86: "composer", P676: "lyricist", P175: "performer", P170: "creator", P57: "director", P112: "founder", P1346: "winner", P710: "participant",
  // 2026-12-02 (たか: エンドロールをもっと長く): everyone else a record names as a person.
  P58: "screenwriter", P161: "cast", P162: "producer", P87: "librettist", P110: "illustrator", P98: "editor", P655: "translator",
  P84: "architect", P88: "commissioner", P1891: "signatory", P488: "chair", P1037: "director", P3342: "significant",
  P138: "named-after", P547: "commemorates", P921: "subject", P180: "depicts",
};

async function wd(url) {
  for (let i = 0; ; i++) {
    try { return await getJSON(url); } catch (e) {
      if (i >= 6 || !/^429/.test(e.message)) throw e;
      await sleep(60000);
    }
  }
}

export async function crawl(run, key, { mode } = {}) {
  if (mode !== "full") {
    const { data: last } = await db.from("crawl_runs").select("started_at").eq("source_key", key).eq("status", "ok")
      .order("started_at", { ascending: false }).limit(1);
    if (last?.[0] && Date.now() - new Date(last[0].started_at).getTime() < 7 * 864e5) { console.log("people: scanned within 7 days, skipping"); return; }
  }
  const records = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, wikidata_id").not("wikidata_id", "is", null)
      .neq("status", "hidden").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    records.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const roles = new Map(); // qid -> Set(role)
  for (let i = 0; i < records.length; i += 50) {
    const j = await wd(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${records.slice(i, i + 50).map((r) => r.wikidata_id).join("|")}`);
    for (const e of Object.values(j.entities ?? {})) {
      run.fetched++;
      for (const [p, role] of Object.entries(ROLES)) for (const s of e.claims?.[p] ?? []) {
        const q = s.mainsnak?.datavalue?.value?.id;
        if (q) (roles.get(q) ?? roles.set(q, new Set()).get(q)).add(role);
      }
    }
    await sleep(600);
  }
  const qids = [...roles.keys()];
  const rows = [];
  for (let i = 0; i < qids.length; i += 50) {
    const j = await wd(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|claims&ids=${qids.slice(i, i + 50).join("|")}`);
    for (const e of Object.values(j.entities ?? {})) {
      if (!(e.claims?.P31 ?? []).some((c) => c.mainsnak?.datavalue?.value?.id === "Q5")) continue;
      const native = e.claims?.P1559?.find((c) => c.rank !== "deprecated")?.mainsnak?.datavalue?.value;
      const lab = native?.text ? { label: native.text, lang: native.language }
        : e.labels?.en ? { label: e.labels.en.value, lang: "en" }
        : Object.values(e.labels ?? {})[0] ? { label: Object.values(e.labels)[0].value, lang: Object.values(e.labels)[0].language } : null;
      if (!lab) continue;
      rows.push({ qid: e.id, label: lab.label.slice(0, 200), lang: lab.lang, roles: [...roles.get(e.id)], updated_at: new Date().toISOString() });
    }
    await sleep(600);
  }
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from("people").upsert(rows.slice(i, i + 500), { onConflict: "qid" });
    if (error) throw error;
  }
  run.inserted = rows.length;
  console.log(`people: ${records.length} records, ${qids.length} named items, ${rows.length} humans stored`);
}
