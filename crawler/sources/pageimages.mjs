// Images for entries whose Wikidata item names no image (P18).
// Asks the item's Wikipedia article (first in a fixed language order) for its lead
// image, restricted by the API to freely licensed files (pilicense=free). The file
// name goes into raw.image; the Commons rights check then reads the licence, author
// and credit as for any other image, so the same rights rules apply.
// Each entry is checked once (raw.pageimage_checked); a full run checks them again.
import { db, getJSON, sleep, rawOf, scope } from "../lib.mjs";

const WIKIS = ["en", "ja", "fr", "es", "pt", "zh", "ko", "ar", "de", "ru", "it", "nl", "pl", "sv", "hi"];

// Reads only the columns it tests, a page of ids at a time, and fetches raw for the hits only:
// filtering on raw->>… in the database scans the whole table once most rows are checked,
// which ran into the statement timeout (2026-12-01).
async function todo(run, mode) {
  const out = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await scope(run, db.from("entries").select("id, source_key, media, wikidata_id, img:raw->>image, pc:raw->>pageimage_checked"))
      .not("wikidata_id", "is", null).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    out.push(...data.filter((r) => r.img == null && (mode === "full" || r.pc == null)));
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const raw = await rawOf(out.map((r) => r.id));
  return out.map(({ img, pc, ...r }) => ({ ...r, raw: raw.get(r.id) ?? {} }));
}

async function leadImages(lang, titles) {
  const j = await getJSON(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&pilicense=free&titles=${encodeURIComponent(titles.join("|"))}`);
  const back = new Map();
  for (const n of [...(j.query?.normalized ?? []), ...(j.query?.redirects ?? [])]) back.set(n.to, back.get(n.from) ?? n.from);
  const out = new Map();
  for (const p of Object.values(j.query?.pages ?? {})) if (p.pageimage) out.set(back.get(p.title) ?? p.title, p.pageimage);
  return out;
}

export async function crawl(run, _key, { mode, limit } = {}) {
  let list = await todo(run, mode);
  if (limit) list = list.slice(0, limit);
  const today = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < list.length; i += 50) {
    const batch = list.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=sitelinks&ids=${batch.map((r) => r.wikidata_id).join("|")}`);
    const byWiki = new Map(); // lang -> [{row, title}]
    for (const r of batch) {
      const links = j.entities?.[r.wikidata_id]?.sitelinks ?? {};
      const lang = WIKIS.find((l) => links[`${l}wiki`]);
      if (lang) (byWiki.get(lang) ?? byWiki.set(lang, []).get(lang)).push({ r, title: links[`${lang}wiki`].title });
    }
    const found = new Map(); // entry id -> [file, lang]
    const failed = new Set(); // entries whose wiki refused (e.g. 429): left unchecked for the next run
    for (const [lang, items] of byWiki) {
      try {
        const imgs = await leadImages(lang, items.map((x) => x.title));
        for (const x of items) if (imgs.get(x.title)) found.set(x.r.id, [imgs.get(x.title), lang]);
      } catch (e) {
        console.warn(`skip ${lang}.wikipedia batch: ${e.message.slice(0, 80)}`);
        for (const x of items) failed.add(x.r.id);
        await sleep(30000);
      }
      await sleep(500);
    }
    const rows = batch.filter((r) => !failed.has(r.id)).map((r) => {
      run.fetched++;
      const f = found.get(r.id);
      const raw = { ...(r.raw ?? {}), pageimage_checked: today };
      if (f) { raw.image = f[0].replace(/_/g, " "); raw.image_via = `wikipedia:${f[1]}`; run.updated++; }
      return { id: r.id, source_key: r.source_key, media: r.media, raw };
    });
    if (rows.length) {
      const { error } = await db.from("entries").upsert(rows, { onConflict: "id" });
      if (error) throw error;
    }
    await sleep(300);
  }
}
