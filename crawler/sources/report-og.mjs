// Read-only report: how many source pages the records point to, and how many of them
// carry a link-preview image (og:image). Writes nothing (no assets, no marks).
import { db, sleep, UA } from "../lib.mjs";
import { parseRobots, readOg } from "./ogimage.mjs";

async function all(table, cols, filter = (q) => q) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await filter(db.from(table).select(cols)).range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return "?"; } };
const group = (h) => /wikipedia\.org$/.test(h) ? "wikipedia" : /wikidata\.org$/.test(h) ? "wikidata" : /wikiquote\.org$/.test(h) ? "wikiquote" : /wikimedia\.org$/.test(h) ? "commons" : "other";

export async function crawl(run) {
  const entries = await all("entries", "id, status, wikidata_id, raw->>ogimage_checked");
  const visible = new Set(entries.filter((e) => e.status !== "hidden").map((e) => e.id));
  console.log(`entries total=${entries.length} visible=${visible.size} withWikidata=${entries.filter((e) => e.wikidata_id).length} ogChecked=${entries.filter((e) => e.ogimage_checked).length}`);

  const assets = await all("assets", "entry_id, license, rights_status, file_url");
  const byLic = {};
  for (const a of assets) { const k = `${a.license === "og:image" ? "og" : "free"}:${a.rights_status}`; byLic[k] = (byLic[k] ?? 0) + 1; }
  const withImg = new Set(assets.filter((a) => a.rights_status === "ok" && visible.has(a.entry_id)).map((a) => a.entry_id));
  console.log(`assets=${assets.length} ${JSON.stringify(byLic)} visibleEntriesWithImage=${withImg.size} distinctFiles=${new Set(assets.map((a) => a.file_url)).size}`);

  const src = await all("sources", "entry_id, url, kind");
  const vis = src.filter((s) => visible.has(s.entry_id));
  const urls = new Set(vis.map((s) => s.url));
  const groups = {}, hosts = {};
  for (const u of urls) { const h = host(u); groups[group(h)] = (groups[group(h)] ?? 0) + 1; hosts[h] = (hosts[h] ?? 0) + 1; }
  console.log(`sources rows=${src.length} visibleRows=${vis.length} distinctUrls=${urls.size} byGroup=${JSON.stringify(groups)}`);
  console.log(`topHosts=${JSON.stringify(Object.entries(hosts).sort((a, b) => b[1] - a[1]).slice(0, 40))}`);
  console.log(`distinctHosts=${Object.keys(hosts).length}`);

  // Sample: try og:image on a random spread of source pages per group.
  const sample = (arr, n) => arr.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
  const perGroup = {};
  for (const u of urls) (perGroup[group(host(u))] ??= []).push(u);
  const robots = new Map();
  for (const [g, list] of Object.entries(perGroup)) {
    const n = g === "other" ? 150 : 40;
    let ok = 0, tried = 0, blocked = 0, fail = 0;
    const examples = [];
    for (const u of sample(list, n)) {
      tried++; run.fetched++;
      try {
        const o = new URL(u).origin;
        if (!robots.has(o)) {
          let rules = [];
          try { const r = await fetch(`${o}/robots.txt`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) }); if (r.ok) rules = parseRobots(await r.text()); } catch {}
          robots.set(o, rules);
        }
        const p = new URL(u).pathname;
        const rule = robots.get(o).filter(([pre]) => p.startsWith(pre)).sort((a, b) => b[0].length - a[0].length)[0];
        if (rule && !rule[1]) { blocked++; continue; }
        const res = await fetch(u, { headers: { "User-Agent": UA, Accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(12000) });
        if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) { fail++; continue; }
        const og = readOg(await res.text(), res.url);
        if (og) { ok++; if (examples.length < 6) examples.push(og.url); }
      } catch { fail++; }
      await sleep(g === "other" ? 200 : 600);
    }
    console.log(`sample ${g}: tried=${tried} og=${ok} robotsBlocked=${blocked} fetchFail=${fail} ex=${JSON.stringify(examples)}`);
  }
}
