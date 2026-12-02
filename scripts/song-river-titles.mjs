// Re-picks the titles shown under the 歌の川 without favouring any of them. MusicBrainz
// search returns matches in its own relevance order (short titles first), so the first page
// of a year is not a fair picture. For each year this takes small slices at random positions
// of that year's matches, LOVE and PEACE in proportion to their counts (at least one PEACE
// slice when the year has any). Counts are left as they are. Writes data/song-river.json and
// public/data/song-river.json. Read-only towards MusicBrainz (≤1 request/second).
import { readFileSync, writeFileSync } from "node:fs";

const UA = "LovePeacePortalBot/0.1 (https://github.com/kono-taka/love-peace-portal)";
const FILE = "data/song-river.json";
const PER_YEAR = 60, SLICE = 15;
const out = JSON.parse(readFileSync(FILE, "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
async function search(query, limit, offset) {
  for (let i = 0; ; i++) {
    const wait = last + 1100 - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    const url = `https://musicbrainz.org/ws/2/release-group?fmt=json&limit=${limit}&offset=${offset}&query=${encodeURIComponent(query)}`;
    let res = null;
    try { res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(30000) }); } catch (e) { console.log("net", e.cause?.code ?? e.message); }
    if (res?.ok) return res.json();
    if (i >= 5) return null;
    await sleep(Math.min(60000, 3000 * 2 ** i));
  }
}
const titleQ = (terms) => `releasegroup:(${terms.map((s) => `"${s}"`).join(" OR ")})`;
const pick = (r) => (r?.["release-groups"] ?? []).map((g) => [g.title, g["first-release-date"] ?? null, g["primary-type"] ?? null, (g["artist-credit"] ?? []).map((a) => a.name + (a.joinphrase ?? "")).join("")]);
const save = () => {
  writeFileSync(FILE, JSON.stringify(out));
  const site = { fetched_at: out.fetched_at, total: out.total, years: Object.fromEntries(Object.entries(out.years).map(([y, v]) => [y, { love: v.love, peace: v.peace, titles: (v.titles ?? []).slice(0, PER_YEAR).map((t) => [t[0], t[3]]) }])) };
  writeFileSync("public/data/song-river.json", JSON.stringify(site));
};

for (const y of Object.keys(out.years).sort().reverse()) {
  const v = out.years[y];
  if (v.sampled) continue;
  const nL = v.love ?? 0, nP = v.peace ?? 0, n = nL + nP;
  if (!n) { v.titles = []; v.sampled = true; continue; }
  const slices = Math.ceil(Math.min(n, PER_YEAR) / SLICE);
  const sP = nP ? Math.max(1, Math.round((slices * nP) / n)) : 0, sL = slices - sP;
  // A year whose slices did not all arrive keeps what it has and is topped up on the next run
  // (v.partial marks titles that already come from random positions).
  const got = new Map((v.partial ? v.titles ?? [] : []).map((t) => [t.join("\u0001"), t]));
  let ok = true;
  for (const [terms, count, k] of [[out.terms.love, nL, sL], [out.terms.peace, nP, sP]]) {
    for (let s = 0; s < k; s++) {
      if (got.size >= 50) break;
      const off = Math.floor(Math.random() * Math.max(1, count - SLICE + 1));
      const r = await search(`${titleQ(terms)} AND firstreleasedate:[${y}-01-01 TO ${y}-12-31]`, SLICE, off);
      if (!r) { ok = false; continue; }
      for (const t of pick(r)) got.set(t.join("\u0001"), t);
    }
  }
  if (!ok && !got.size) { console.log(y, "skip"); continue; }
  v.titles = [...got.values()];
  v.sampled = ok || got.size >= 45;
  if (v.sampled) delete v.partial; else v.partial = true;
  delete v.loveTitles; delete v.peaceTitles;
  console.log(y, nL, nP, v.titles.length);
  save();
}
save();
console.log("done");
