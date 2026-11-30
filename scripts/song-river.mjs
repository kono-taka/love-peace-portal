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
    if (i >= 8) throw new Error(`${res?.status} ${url}`);
    if (res) console.log("http", res.status);
    await sleep(Math.min(60000, 3000 * 2 ** i));
  }
}
const q = (s) => `"${s}"`;
const titleQ = (terms) => `releasegroup:(${terms.map(q).join(" OR ")})`;
const yearQ = (y) => `firstreleasedate:[${y}-01-01 TO ${y}-12-31]`;
const all = [...TERMS.love, ...TERMS.peace];

const out = { source: "MusicBrainz release groups (CC0)", fetched_at: new Date().toISOString(), terms: TERMS, probe: {}, total: {}, years: {}, byTermDecade: {} };

// Probe which date syntax works.
for (const v of ["firstreleasedate:1967", yearQ(1967)]) out.probe[v] = (await search(`releasegroup:"love" AND ${v}`)).count;
console.log("probe", out.probe);

out.total.love = (await search(titleQ(TERMS.love))).count;
out.total.peace = (await search(titleQ(TERMS.peace))).count;
out.total.all = (await search(titleQ(all))).count;
out.total.undated_or_before = null;
console.log("total", out.total);

for (let y = FROM; y <= TO; y++) {
  const love = await search(`${titleQ(TERMS.love)} AND ${yearQ(y)}`, 100);
  const peace = await search(`${titleQ(TERMS.peace)} AND ${yearQ(y)}`, 50);
  const pick = (r) => (r["release-groups"] ?? []).map((g) => [g.title, g["first-release-date"] ?? null, g["primary-type"] ?? null, (g["artist-credit"] ?? []).map((a) => a.name + (a.joinphrase ?? "")).join("")]);
  out.years[y] = { love: love.count, peace: peace.count, titles: [...pick(love), ...pick(peace)] };
  console.log(y, love.count, peace.count);
}
for (const t of all) {
  out.byTermDecade[t] = {};
  for (let d = FROM; d <= TO; d += 10) {
    out.byTermDecade[t][d] = (await search(`releasegroup:${q(t)} AND firstreleasedate:[${d}-01-01 TO ${d + 9}-12-31]`)).count;
  }
  console.log(t, out.byTermDecade[t]);
}
// Before FROM
out.total.before = (await search(`${titleQ(all)} AND firstreleasedate:[0001-01-01 TO ${FROM - 1}-12-31]`)).count;
writeFileSync("song-river.json", JSON.stringify(out));
console.log("done", out.total);
