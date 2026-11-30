// Today's news: every article GDELT lists for the last 24 hours that mentions peace or love,
// as headline, language and link only (never the article text). GDELT monitors news in about
// 65 languages and searches them in translation, so the headlines are in their own language.
// Nothing is chosen: every article the API returns is kept, ordered by the time GDELT saw it.
//
// The day's list is a gzip JSON file in Supabase Storage (bucket "news", public), one file per
// day plus latest.json.gz — Storage has its own free quota, so the database does not grow.
//   { day, at, counts: {peace, love, all}, items: [[title, lang, url, w]] }  w: 1 peace, 2 love, 3 both
//   gaps: windows GDELT did not answer (their articles are missing from the day)
import zlib from "node:zlib";
import { db, sleep, UA } from "../lib.mjs";

const WORDS = { peace: 1, love: 2 };
const BUCKET = "news";
const CAP = 250;
let gaps = []; // GDELT returns at most 250 articles per request

// GDELT names languages in English; the site uses ISO 639-1 codes.
const LANG = {
  Afrikaans: "af", Albanian: "sq", Arabic: "ar", Armenian: "hy", Azerbaijani: "az", Basque: "eu", Belarusian: "be",
  Bengali: "bn", Bosnian: "bs", Bulgarian: "bg", Catalan: "ca", Chinese: "zh", Croatian: "hr", Czech: "cs",
  Danish: "da", Dutch: "nl", English: "en", Estonian: "et", Finnish: "fi", French: "fr", Galician: "gl",
  Georgian: "ka", German: "de", Greek: "el", Gujarati: "gu", Hebrew: "he", Hindi: "hi", Hungarian: "hu",
  Icelandic: "is", Indonesian: "id", Italian: "it", Japanese: "ja", Kannada: "kn", Kazakh: "kk", Korean: "ko",
  Latvian: "lv", Lithuanian: "lt", Macedonian: "mk", Malay: "ms", Malayalam: "ml", Marathi: "mr", Mongolian: "mn",
  Nepali: "ne", Norwegian: "no", Persian: "fa", Polish: "pl", Portuguese: "pt", Punjabi: "pa", Romanian: "ro",
  Russian: "ru", Serbian: "sr", Sinhala: "si", Slovak: "sk", Slovenian: "sl", Somali: "so", Spanish: "es",
  Swahili: "sw", Swedish: "sv", Tagalog: "tl", Tamil: "ta", Telugu: "te", Thai: "th", Turkish: "tr",
  Ukrainian: "uk", Urdu: "ur", Uzbek: "uz", Vietnamese: "vi", Welsh: "cy", Pashto: "ps", Kurdish: "ku",
  Amharic: "am", Burmese: "my", Khmer: "km", Lao: "lo", Tibetan: "bo", Hausa: "ha", Yoruba: "yo",
};
const code = (name) => LANG[name] ?? (name ? name.toLowerCase().slice(0, 12) : "");

const stamp = (ms) => new Date(ms).toISOString().replace(/[-:T]/g, "").slice(0, 14);
let last = 0;
async function gdelt(word, from, to) {
  const wait = last + 5500 - Date.now(); // GDELT asks for one request every 5 seconds
  if (wait > 0) await sleep(wait);
  last = Date.now();
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${word}&mode=artlist&format=json&sort=dateasc&maxrecords=${CAP}&startdatetime=${stamp(from)}&enddatetime=${stamp(to)}`;
  for (let i = 0; i < 6; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) });
      const text = await res.text();
      if (!res.ok) throw new Error(`${res.status} ${text.slice(0, 60)}`);
      if (!text.trim()) return []; // an empty window answers with an empty body
      return JSON.parse(text).articles ?? [];
    } catch (e) {
      console.warn(`gdelt ${word} ${stamp(from)}: ${e.message}`);
      await sleep(20000 * (i + 1)); // shared runners often start out rate-limited
      last = Date.now();
    }
  }
  return null; // given up: the window is counted as a gap
}

// One window; split it into quarters while it is full (GDELT's finest step is 15 minutes).
async function windowed(word, from, to, out) {
  const arts = await gdelt(word, from, to);
  if (!arts) { gaps.push(`${word} ${stamp(from)}`); return; }
  if (arts.length >= CAP && to - from > 15 * 60e3) {
    const q = (to - from) / 4;
    for (let k = 0; k < 4; k++) await windowed(word, from + k * q, from + (k + 1) * q, out);
    return;
  }
  if (arts.length >= CAP) console.warn(`gdelt ${word} ${stamp(from)}: 15-minute window still full, ${CAP} kept`);
  out.push(...arts);
}

// The last 24 hours, up to the current quarter hour.
export async function collect(run = { fetched: 0 }) {
  const to = Math.floor(Date.now() / (15 * 60e3)) * 15 * 60e3;
  const from = to - 24 * 3600e3;
  const byUrl = new Map();
  gaps = [];
  for (const [word, bit] of Object.entries(WORDS)) {
    const arts = [];
    for (let h = from; h < to; h += 3600e3) await windowed(word, h, h + 3600e3, arts);
    for (const a of arts) {
      run.fetched++;
      if (!a.url || !a.title) continue;
      const cur = byUrl.get(a.url);
      if (cur) cur.w |= bit;
      else byUrl.set(a.url, { t: a.title.replace(/\s+/g, " ").trim().slice(0, 300), l: code(a.language), u: a.url, s: a.seendate ?? "", w: bit });
    }
    console.log(`gdelt ${word}: ${arts.length} articles listed`);
  }
  const items = [...byUrl.values()].sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : 0)).map((x) => [x.t, x.l, x.u, x.w]);
  const counts = {
    peace: items.filter((x) => x[3] & 1).length,
    love: items.filter((x) => x[3] & 2).length,
    all: items.length,
  };
  const langs = {};
  for (const x of items) langs[x[1]] = (langs[x[1]] ?? 0) + 1;
  console.log(`gdelt headlines: ${JSON.stringify(counts)} langs=${Object.keys(langs).length} ${JSON.stringify(langs)}`);
  if (gaps.length) console.warn(`gdelt windows not read: ${gaps.join(", ")}`);
  return { day: new Date(to).toISOString().slice(0, 10), at: new Date(to).toISOString(), counts, gaps: gaps.length, items };
}

export async function crawl(run) {
  const data = await collect(run);
  if (!data.items.length) throw new Error("no headlines listed; the previous day's file is kept");
  const { day, items } = data;
  const body = zlib.gzipSync(JSON.stringify(data), { level: 9 });
  const { error: be } = await db.storage.createBucket(BUCKET, { public: true });
  if (be && !/exist/i.test(be.message)) throw be;
  for (const path of [`gdelt/${day}.json.gz`, "gdelt/latest.json.gz"]) {
    const { error } = await db.storage.from(BUCKET).upload(path, body, { contentType: "application/gzip", upsert: true, cacheControl: "300" });
    if (error) throw error;
  }
  run.inserted = items.length;
  console.log(`stored ${BUCKET}/gdelt/${day}.json.gz ${(body.length / 1024).toFixed(0)} KB`);
}
