// One-off, read-only data pull for the "song river" prototype (歌の川).
// Counts MusicBrainz release groups whose title contains love / peace (in several
// languages) per year of first release, and keeps up to 100 titles per year.
// Writes data/song-river.json (full, resumable) and public/data/song-river.json (what the
// site's 歌の川 section fetches); touches no database. MusicBrainz asks for ≤1 request/second.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const UA = "LovePeacePortalBot/0.1 (https://github.com/kono-taka/love-peace-portal)";
const TERMS = {
  love: ["love", "愛", "爱", "사랑", "amor", "amour", "liebe", "любовь", "حب", "प्रेम"],
  peace: ["peace", "平和", "和平", "평화", "paz", "paix", "frieden", "мир", "سلام", "शांति"],
};
const FROM = 1900, TO = new Date().getUTCFullYear();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
async function search(query, limit = 1, offset = 0) {
  for (let i = 0; ; i++) {
    const wait = last + 1100 - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    const url = `https://musicbrainz.org/ws/2/release-group?fmt=json&limit=${limit}&offset=${offset}&query=${encodeURIComponent(query)}`;
    let res = null;
    try { res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(30000) }); } catch (e) { console.log("net", e.cause?.code ?? e.message); }
    if (res?.ok) return res.json();
    if (i >= 5) throw new Error(`${res?.status} ${url}`);
    if (res) console.log("http", res.status);
    await sleep(Math.min(60000, 3000 * 2 ** i));
  }
}
const q = (s) => `"${s}"`;
const titleQ = (terms) => `releasegroup:(${terms.map(q).join(" OR ")})`;
const yearQ = (y) => `firstreleasedate:[${y}-01-01 TO ${y}-12-31]`;
const all = [...TERMS.love, ...TERMS.peace];

// Resume from an earlier partial run when data/song-river.json exists.
const FILE = "data/song-river.json";
const out = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { source: "MusicBrainz release groups (CC0)", fetched_at: new Date().toISOString(), terms: TERMS, probe: {}, total: {}, years: {}, byTermDecade: {} };
out.fetched_at = new Date().toISOString();

const save = () => writeFileSync(FILE, JSON.stringify(out));
const safe = async (query, limit) => { try { return await search(query, limit); } catch (e) { console.log("skip", e.message.slice(0, 80)); return null; } };
const pick = (r) => (r?.["release-groups"] ?? []).map((g) => [g.title, g["first-release-date"] ?? null, g["primary-type"] ?? null, (g["artist-credit"] ?? []).map((a) => a.name + (a.joinphrase ?? "")).join("")]);

if (out.total.all == null) for (const [k, terms] of [["love", TERMS.love], ["peace", TERMS.peace], ["all", all]]) out.total[k] = (await safe(titleQ(terms)))?.count ?? null;
console.log("total", out.total);

// Years are fetched in passes: MusicBrainz is often busy, so a failed year is retried
// in a later pass instead of stopping the run. Partial results are saved every year.
for (let pass = 0; pass < 6; pass++) {
  for (let y = TO; y >= FROM; y--) {
    const cur = out.years[y] ?? {};
    if (cur.love == null) { const r = await safe(`${titleQ(TERMS.love)} AND ${yearQ(y)}`, 60); if (r) { cur.love = r.count; cur.loveTitles = pick(r); } }
    if (cur.peace == null) { const r = await safe(`${titleQ(TERMS.peace)} AND ${yearQ(y)}`, 30); if (r) { cur.peace = r.count; cur.peaceTitles = pick(r); } }
    out.years[y] = cur;
    console.log(pass, y, cur.love, cur.peace);
    save();
  }
  if (Object.values(out.years).every((v) => v.love != null && v.peace != null)) break;
}
for (const v of Object.values(out.years)) { v.titles = [...(v.loveTitles ?? []), ...(v.peaceTitles ?? []), ...(v.titles ?? [])].slice(0, 90); delete v.loveTitles; delete v.peaceTitles; }
if (out.total.before == null) out.total.before = (await safe(`${titleQ(all)} AND firstreleasedate:[0001-01-01 TO ${FROM - 1}-12-31]`))?.count ?? null;
save();
// Compact copy the site fetches (/data/song-river.json): counts and up to 60 [title, artist] per year.
const site = { fetched_at: out.fetched_at, total: out.total, years: Object.fromEntries(Object.entries(out.years).map(([y, v]) => [y, { love: v.love, peace: v.peace, titles: (v.titles ?? []).slice(0, 60).map((t) => [t[0], t[3]]) }])) };
writeFileSync("public/data/song-river.json", JSON.stringify(site));
console.log("done", out.total);
