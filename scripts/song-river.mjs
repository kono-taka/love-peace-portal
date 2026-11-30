// One-off, read-only data pull for the "song river" prototype (歌の川).
// Counts MusicBrainz release groups whose title contains love / peace (in several
// languages) per year of first release, and keeps up to 100 titles per year.
// Writes song-river.json; touches no database. MusicBrainz asks for ≤1 request/second.
import { writeFileSync } from "node:fs";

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
    try { res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } }); } catch (e) { console.log("net", e.cause?.code ?? e.message); }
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

const out = { source: "MusicBrainz release groups (CC0)", fetched_at: new Date().toISOString(), terms: TERMS, probe: {}, total: {}, years: {}, byTermDecade: {} };

const save = () => writeFileSync("song-river.json", JSON.stringify(out));
const safe = async (query, limit) => { try { return await search(query, limit); } catch (e) { console.log("skip", e.message.slice(0, 80)); return null; } };
const pick = (r) => (r?.["release-groups"] ?? []).map((g) => [g.title, g["first-release-date"] ?? null, g["primary-type"] ?? null, (g["artist-credit"] ?? []).map((a) => a.name + (a.joinphrase ?? "")).join("")]);

for (const [k, terms] of [["love", TERMS.love], ["peace", TERMS.peace], ["all", all]]) out.total[k] = (await safe(titleQ(terms)))?.count ?? null;
console.log("total", out.total);

// Years are fetched in passes: MusicBrainz is often busy, so a failed year is retried
// in a later pass instead of stopping the run. Partial results are saved every year.
for (let pass = 0; pass < 4; pass++) {
  for (let y = FROM; y <= TO; y++) {
    const cur = out.years[y] ?? {};
    if (cur.love == null) { const r = await safe(`${titleQ(TERMS.love)} AND ${yearQ(y)}`, 60); if (r) { cur.love = r.count; cur.loveTitles = pick(r); } }
    if (cur.peace == null) { const r = await safe(`${titleQ(TERMS.peace)} AND ${yearQ(y)}`, 30); if (r) { cur.peace = r.count; cur.peaceTitles = pick(r); } }
    out.years[y] = cur;
    console.log(pass, y, cur.love, cur.peace);
    save();
  }
  if (Object.values(out.years).every((v) => v.love != null && v.peace != null)) break;
}
for (const v of Object.values(out.years)) { v.titles = [...(v.loveTitles ?? []), ...(v.peaceTitles ?? [])]; delete v.loveTitles; delete v.peaceTitles; }
out.total.before = (await safe(`${titleQ(all)} AND firstreleasedate:[0001-01-01 TO ${FROM - 1}-12-31]`))?.count ?? null;
save();
console.log("done", out.total);
