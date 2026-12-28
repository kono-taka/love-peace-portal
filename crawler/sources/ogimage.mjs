// Link-preview images (og:image) from an entry's own website, for entries that still
// have no freely licensed image. Decided by たか 2026-11-30 ("ちゃんと参照出せばOGP使ってもいい").
// Kept to the form of an SNS link card:
//   * the image is never copied or stored: file_url points at the site's own og:image
//     and the browser loads it from there;
//   * the asset records the page it came from (original_url) and the site name/domain
//     (author, credit_line), so the card can always show and link the source;
//   * licence is "og:image", so it is always distinguishable from PD/CC images;
//   * sites whose robots.txt disallows us, pages marked noindex/noimageindex, and pages
//     without og:image are skipped. A removal request is honoured by setting
//     rights_status = 'rejected' on the asset (the crawler never re-adds a checked page).
// Pages: the item's official website (Wikidata P856).
import { db, getJSON, sleep, UA, rawOf, scope } from "../lib.mjs";

const robotsCache = new Map();
async function allowed(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    let rules = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(10000) });
      if (res.ok) rules = parseRobots(await res.text());
      else if (res.status === 401 || res.status === 403) rules = [["/", false]];
    } catch { /* unreachable robots.txt: treat as no rules */ }
    robotsCache.set(u.origin, rules);
  }
  const path = u.pathname + u.search;
  let best = null;
  for (const [prefix, allow] of robotsCache.get(u.origin)) {
    if (path.startsWith(prefix) && (!best || prefix.length >= best[0].length)) best = [prefix, allow];
  }
  return best ? best[1] : true;
}
// Rules for our bot if named, else for "*". Returns [[prefix, allow]]; "Disallow: /" → ["/", false].
export function parseRobots(text) {
  const groups = [];
  let cur = null, lastWasAgent = false;
  for (const line of text.split(/\r?\n/)) {
    const m = line.replace(/#.*/, "").trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "user-agent") {
      if (!lastWasAgent) groups.push((cur = { agents: [], rules: [] }));
      cur.agents.push(v.toLowerCase()); lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (k === "allow" || k === "disallow") && v) cur.rules.push([v.replace(/\*.*$/, ""), k === "allow"]);
    }
  }
  const mine = groups.find((g) => g.agents.some((a) => a !== "*" && "lovepeaceportalbot".includes(a)));
  return (mine ?? groups.find((g) => g.agents.includes("*")))?.rules ?? [];
}

const attr = (html, re) => { const m = html.match(re); return m ? m[1].replace(/&amp;/g, "&").trim() : null; };
export function readOg(html, base) {
  const head = html.slice(0, 200000);
  const meta = (p) => attr(head, new RegExp(`<meta[^>]+(?:property|name)=["']${p}["'][^>]*content=["']([^"']+)["']`, "i"))
    ?? attr(head, new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${p}["']`, "i"));
  const robots = (meta("robots") ?? "").toLowerCase();
  if (/noindex|noimageindex|none/.test(robots)) return null;
  const img = meta("og:image:secure_url") ?? meta("og:image");
  if (!img) return null;
  let url;
  try { url = new URL(img, base).href; } catch { return null; }
  if (!/^https:/.test(url)) return null; // the site is https; mixed content would not load
  // Broken values written by the site itself never load (seen 2026-12-01: "https://www.gob.mxhttps://…",
  // "https://life-peace.orgundefined/…"): a host must end in letters and hold no "http".
  const h = new URL(url).hostname;
  if (/https?|undefined|null/i.test(h) || !/\.[a-z]{2,}$/i.test(h)) return null;
  // Site logos, icons and stock placeholders are not images of the entry (and logos are
  // excluded everywhere on the portal).
  if (/logo|icon|favicon|sprite|placeholder|default[-_.]|no[-_]?image|blank\./i.test(url)) return null;
  return { url, site: meta("og:site_name"), w: Number(meta("og:image:width")) || null, h: Number(meta("og:image:height")) || null };
}

// Reads only the columns it tests and fetches raw for the hits only (see pageimages.mjs).
async function todo(run, mode) {
  const out = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await scope(run, db.from("entries").select("id, source_key, media, wikidata_id, oc:raw->>ogimage_checked, assets(id)"))
      .not("wikidata_id", "is", null).gt("id", after).order("id").limit(1000);
    if (error) throw error;
    out.push(...data.filter((r) => !r.assets?.length && (mode === "full" || r.oc == null)));
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  const raw = await rawOf(out.map((r) => r.id));
  return out.map(({ oc, ...r }) => ({ ...r, raw: raw.get(r.id) ?? {} }));
}

export async function crawl(run, _key, { mode, limit } = {}) {
  // Withdraw link previews collected before the logo/icon rule existed.
  const { data: withdrawn, error: we } = await db.from("assets").update({ rights_status: "rejected" })
    .eq("license", "og:image").eq("rights_status", "ok")
    .or("file_url.ilike.*logo*,file_url.ilike.*icon*,file_url.ilike.*placeholder*,file_url.ilike.*noimage*,file_url.ilike.*no_image*,file_url.ilike.*no-image*")
    .select("id");
  if (we) throw we;
  if (withdrawn.length) console.log(`og-image: withdrew ${withdrawn.length} logo/icon previews`);
  let list = await todo(run, mode);
  if (limit) list = list.slice(0, limit);
  const today = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < list.length; i += 50) {
    const batch = list.slice(i, i + 50);
    const j = await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${batch.map((r) => r.wikidata_id).join("|")}`);
    const marks = [];
    for (const r of batch) {
      run.fetched++;
      const site = j.entities?.[r.wikidata_id]?.claims?.P856?.find((c) => c.rank !== "deprecated")?.mainsnak?.datavalue?.value;
      marks.push({ id: r.id, source_key: r.source_key, media: r.media, raw: { ...(r.raw ?? {}), ogimage_checked: today } });
      if (!site || !/^https?:\/\//.test(site)) continue;
      try {
        if (!(await allowed(site))) continue;
        const res = await fetch(site, { headers: { "User-Agent": UA, Accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(15000) });
        if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) continue;
        if (/noindex|noimageindex/i.test(res.headers.get("x-robots-tag") ?? "")) continue;
        const page = res.url;
        if (page !== site && !(await allowed(page))) continue;
        const og = readOg(await res.text(), page);
        if (!og) continue;
        const host = new URL(page).hostname.replace(/^www\./, "");
        const { error } = await db.from("assets").upsert({
          entry_id: r.id, kind: "image", original_url: page, file_url: og.url, width: og.w, height: og.h,
          license: "og:image", license_url: null, author: og.site ?? host,
          credit_line: `${og.site ? og.site + " / " : ""}${host}`,
          rights_status: "ok", rights_checked_at: new Date().toISOString(),
        }, { onConflict: "entry_id,original_url" });
        if (error) throw error;
        run.inserted++;
      } catch (e) {
        if (e && typeof e === "object" && "hint" in e) throw e; // database (PostgREST) errors stop the run; bad URLs, network errors and timeouts skip the site
      }
      await sleep(1000);
    }
    const { error } = await db.from("entries").upsert(marks, { onConflict: "id" });
    if (error) throw error;
  }
}
