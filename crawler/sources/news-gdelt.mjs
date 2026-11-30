// Today's news: every article GDELT saw in the last 24 hours whose headline names peace or love,
// in its own language — headline, language and link only (never the article text).
// GDELT publishes, every 15 minutes, the list of news articles it found worldwide (GKG files:
// English, and about 65 other languages in the "translation" stream), each with its page title.
// We read all 96 + 96 files of the day and keep the articles whose title contains a peace or love
// word of its language (the word lists below). The same rule for every article; nothing is chosen.
//
// The day's list is a gzip JSON file in Supabase Storage (bucket "news", public), one file per
// day plus latest.json.gz — Storage has its own free quota, so the database does not grow.
//   { day, at, counts: {peace, love, all}, files, missing, items: [[title, lang, url, w]] }
//   w: 1 peace, 2 love, 3 both. files/missing: 15-minute files read / not available.
import zlib from "node:zlib";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { db, sleep, UA } from "../lib.mjs";

const BUCKET = "news";
const BASE = "http://data.gdeltproject.org/gdeltv2";

// Word lists per GDELT language code: [peace, love]. A word ending in * also matches longer
// forms (inflections); others match the whole word only. Scripts without spaces use plain
// substrings. Ambiguous words are left out or narrowed (Russian мир also means "world",
// Polish pokój also "room", Swedish/Danish fred- also "Friday", Japanese 愛知/愛媛 are places),
// so some articles are missed rather than wrongly counted.
const L = "\\p{L}\\p{M}";
const words = (list) => new RegExp(list.split("|").map((w) => (w.endsWith("*") ? `(?<![${L}])${w.slice(0, -1)}[${L}]*` : `(?<![${L}])${w}(?![${L}])`)).join("|"), "iu");
const raw = (s) => new RegExp(s, "u");
export const TERMS = {
  eng: [words("peace|peaceful*|peacekeep*|peacemak*|peacebuild*|ceasefire*|cease-fire*|truce*"), words("love|loves|loved|lover|lovers|loving")],
  deu: [words("frieden*|friedlich*|waffenruhe|waffenstillstand*"), words("liebe|lieben|liebt|liebes*|verliebt*")],
  fra: [words("paix|pacifique*|cessez-le-feu|trêve*"), words("amour*|amoureu*")],
  spa: [words("paz|pacífic*|alto el fuego|tregua*"), words("amor|amores|amoros*|enamorad*")],
  por: [words("paz|pacífic*|cessar-fogo|trégua*"), words("amor|amores|amoros*|apaixonad*")],
  glg: [words("paz|tregua*"), words("amor|amores")],
  cat: [words("pau|treva*"), words("amor|amors|enamorat*")],
  ita: [words("pace|pacifico|pacifica|tregua|cessate il fuoco"), words("amore|amori|amoros*|innamorat*")],
  ron: [words("pace|pacea|păcii|armistițiu*|armistitiu*"), words("dragoste*|dragostea|iubire*|iubirea")],
  nld: [words("vrede*|wapenstilstand*|bestand"), words("liefde*|verliefd*")],
  swe: [words("fred|freden|freds*|fredlig*|vapenvila*"), words("kärlek*|förälsk*")],
  dan: [words("fred|freden|freds*|fredelig*|våbenhvile*"), words("kærlighed*|forelsk*")],
  nor: [words("fred|freden|freds*|fredelig*|våpenhvile*"), words("kjærlighet*|forelsk*")],
  isl: [words("friður|frið*|vopnahlé*"), words("ást|ástar|ástin*")],
  fin: [words("rauha*|aselepo*|tulitauko*"), words("rakkau*|rakast*")],
  est: [words("rahu|rahu*|relvarahu*"), words("armastus*")],
  lav: [words("miers|miera|mieru|pamier*"), words("mīlestīb*|mīlest*")],
  lit: [words("taika|taikos|taiką|taikai|paliaub*"), words("meilė|meilės|meilę|meile")],
  pol: [words("pokoju|pokojow*|rozejm*|zawieszenie broni"), words("miłość|miłości|miłością|zakocha*")],
  ces: [words("mír|míru|mírem|mírov*|příměří"), words("láska|lásky|lásce|lásku|láskou|zamilova*")],
  slk: [words("mier|mieru|mierom|mierov*|prímerie*"), words("láska|lásky|láske|lásku|láskou|zaľúben*")],
  slv: [words("mir|miru|mirom|mirovn*|premirje*"), words("ljubezen|ljubezni|ljubeznij*")],
  hrv: [words("mir|mira|miru|mirom|mirovn*|primirje*"), words("ljubav|ljubavi|ljubavn*")],
  bos: [words("mir|mira|miru|mirom|mirovn*|primirje*"), words("ljubav|ljubavi|ljubavn*")],
  srp: [words("мир|мира|миру|миром|мировн*|примирје*|mir|mira|miru|mirovn*"), words("љубав*|ljubav*")],
  bul: [words("мир|мира|мирн*|примирие*"), words("любов*|любовн*")],
  mkd: [words("мир|мирот|мирн*|примирје*"), words("љубов*")],
  rus: [words("мирн*|перемири*|миротвор*|прекращение огня"), words("любовь|любви|любовью|любовн*|влюб*")],
  ukr: [words("мир|миру|миром|мирн*|перемир*|миротвор*"), words("любов*|кохан*|закохан*")],
  bel: [words("мір|міру|мірн*|перамір*"), words("каханн*|любоў*")],
  ell: [words("ειρήνη*|ειρήνης|ειρηνευτ*|ειρηνικ*|εκεχειρία*"), words("αγάπη*|αγάπης|έρωτα*|έρωτας")],
  tur: [words("barış|barışı|barışa|barışın|barışçıl*|ateşkes*"), words("aşk|aşkı|aşka|aşkın|sevgi*")],
  aze: [words("sülh*|atəşkəs*"), words("sevgi*|məhəbbət*|eşq*")],
  axe: [words("sülh*|atəşkəs*"), words("sevgi*|məhəbbət*|eşq*")],
  sqi: [words("paqe*|paqja|armëpushim*"), words("dashuri*")],
  hye: [words("խաղաղ*|հրադադար*"), words("սեր|սերը|սիրո*")],
  kat: [raw("მშვიდობ|ზავ"), raw("სიყვარულ")],
  heb: [words("שלום|השלום|הפסקת אש|הפסקת האש"), words("אהבה|האהבה|אהבת")],
  ara: [raw("(^|[\\s«\"(،:])(و?ال|و|ب|ل)?(سلام|مصالحة)(?=$|[\\s»\")،.:])|وقف إطلاق النار|هدنة"), raw("(^|[\\s«\"(،:])(و?ال|و|ب|ل)?حب(?=$|[\\s»\")،.:])")],
  fas: [raw("صلح|آتش‌بس|آتش بس"), raw("عشق|محبت")],
  urd: [raw("امن(?!یت)|صلح|جنگ بندی"), raw("محبت|پیار|عشق")],
  pus: [raw("سوله|اوربند"), raw("مینه")],
  hin: [raw("शांति|शान्ति|युद्धविराम|संघर्ष विराम"), raw("प्रेम|प्यार|मोहब्बत")],
  mar: [raw("शांतता|शांती|युद्धविराम"), raw("प्रेम")],
  nep: [raw("शान्ति|शांति|युद्धविराम"), raw("प्रेम|माया")],
  ben: [raw("শান্তি|যুদ্ধবিরতি"), raw("প্রেম|ভালোবাসা|ভালবাসা")],
  pan: [raw("ਸ਼ਾਂਤੀ|ਅਮਨ"), raw("ਪਿਆਰ|ਪ੍ਰੇਮ")],
  guj: [raw("શાંતિ|યુદ્ધવિરામ"), raw("પ્રેમ")],
  tam: [raw("அமைதி|போர்நிறுத்த"), raw("காதல்|அன்பு")],
  tel: [raw("శాంతి|కాల్పుల విరమణ"), raw("ప్రేమ")],
  kan: [raw("ಶಾಂತಿ|ಕದನ ವಿರಾಮ"), raw("ಪ್ರೀತಿ|ಪ್ರೇಮ")],
  mal: [raw("സമാധാന|വെടിനിർത്ത"), raw("സ്നേഹ|പ്രണയ")],
  sin: [raw("සාම"), raw("ආදර")],
  tha: [raw("สันติ|หยุดยิง"), raw("ความรัก")],
  vie: [words("hòa bình|hoà bình|ngừng bắn|đình chiến"), words("tình yêu")],
  ind: [words("damai|perdamaian|gencatan senjata"), words("cinta")],
  msa: [words("damai|perdamaian|gencatan senjata"), words("cinta")],
  tgl: [words("kapayapaan|tigil-putukan"), words("pag-ibig|pagmamahal")],
  swa: [words("amani|usitishaji"), words("upendo|mapenzi")],
  zho: [raw("和平|和解|停火|停戰|停战|休戰|休战"), raw("愛情|爱情|愛心|爱心|博愛|博爱|仁愛|仁爱|戀愛|恋爱")],
  jpn: [raw("平和|和平|停戦|和解"), raw("愛(?![知媛])|恋")],
  kor: [raw("평화|휴전|화해"), raw("사랑")],
  hun: [words("béke*|fegyverszünet*"), words("szerelem*|szerelm*|szeretet*")],
  mon: [words("энх|энх тайван*|эвлэр*"), words("хайр*")],
  kaz: [words("бейбіт*|бітім*"), words("махаббат*|сүйіспеншілік*")],
  uzb: [words("tinchlik*|sulh*"), words("sevgi*|muhabbat*")],
};
// GDELT language code → code shown on the site
const ISO = { eng: "en", deu: "de", fra: "fr", spa: "es", por: "pt", glg: "gl", cat: "ca", ita: "it", ron: "ro", nld: "nl", swe: "sv", dan: "da", nor: "no", isl: "is", fin: "fi", est: "et", lav: "lv", lit: "lt", pol: "pl", ces: "cs", slk: "sk", slv: "sl", hrv: "hr", bos: "bs", srp: "sr", bul: "bg", mkd: "mk", rus: "ru", ukr: "uk", bel: "be", ell: "el", tur: "tr", aze: "az", axe: "az", sqi: "sq", hye: "hy", kat: "ka", heb: "he", ara: "ar", fas: "fa", urd: "ur", pus: "ps", hin: "hi", mar: "mr", nep: "ne", ben: "bn", pan: "pa", guj: "gu", tam: "ta", tel: "te", kan: "kn", mal: "ml", sin: "si", tha: "th", vie: "vi", ind: "id", msa: "ms", tgl: "tl", swa: "sw", zho: "zh", jpn: "ja", kor: "ko", hun: "hu", mon: "mn", kaz: "kk", uzb: "uz" };

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(\w+);/g, (m, k) => ENT[k] ?? m)
  .replace(/\s+/g, " ").trim();

// Which words a title carries in its language: 0 none, 1 peace, 2 love, 3 both.
export function match(lang, title) {
  const t = TERMS[lang];
  if (!t || !title) return 0;
  return (t[0].test(title) ? 1 : 0) | (t[1].test(title) ? 2 : 0);
}

const own = (s) => Buffer.from(s, "utf8").toString("utf8");
const stamp = (ms) => new Date(ms).toISOString().replace(/[-:T]/g, "").slice(0, 14);
const parseStamp = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12), +s.slice(12, 14));

async function readGkg(url, tmp) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(120000) });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(String(res.status));
      const file = path.join(tmp, "f.zip");
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      return execFileSync("unzip", ["-p", file], { maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8");
    } catch (e) {
      console.warn(`gkg ${url.split("/").pop()}: ${e.message.split("\n")[0]}`);
      await sleep(5000 * (i + 1));
    }
  }
  return null;
}

// The last 24 hours of both streams, up to the newest file GDELT has published.
export async function collect(run = { fetched: 0 }) {
  const last = await (await fetch(`${BASE}/lastupdate.txt`, { headers: { "User-Agent": UA } })).text();
  const end = parseStamp(last.match(/(\d{14})\.gkg\.csv\.zip/)[1]);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gkg-"));
  const byUrl = new Map();
  let files = 0, missing = 0;
  for (let t = end - 24 * 3600e3 + 15 * 60e3; t <= end; t += 15 * 60e3) {
    for (const stream of ["", "translation."]) {
      const csv = await readGkg(`${BASE}/${stamp(t)}.${stream}gkg.csv.zip`, tmp);
      if (csv == null) { missing++; continue; }
      files++;
      if (process.env.GKG_DEBUG) console.log(`gkg ${stamp(t)} ${stream || "eng."} ${csv.length >> 20} MB, kept ${byUrl.size}, heap ${process.memoryUsage().heapUsed >> 20} MB`);
      for (const line of csv.split("\n")) {
        if (!line) continue;
        const c = line.split("\t");
        run.fetched++;
        const url = c[4];
        const title0 = c[26]?.match(/<PAGE_TITLE>(.*?)<\/PAGE_TITLE>/)?.[1];
        if (!url || !title0 || !/^https?:/.test(url)) continue;
        const lang = stream ? c[25]?.match(/srclc:(\w+)/)?.[1] ?? "" : "eng";
        const title = decode(title0);
        const w = match(lang, title);
        if (!w) continue;
        const cur = byUrl.get(url);
        if (cur) { cur.w |= w; continue; }
        const u = own(url);
        // Copies, so the kept strings do not hold the whole 40 MB file in memory.
        byUrl.set(u, { t: own(title.slice(0, 300)), l: own(ISO[lang] ?? lang), u, s: own(c[1] ?? ""), w });
      }
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const items = [...byUrl.values()].sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : 0)).map((x) => [x.t, x.l, x.u, x.w]);
  const counts = { peace: items.filter((x) => x[3] & 1).length, love: items.filter((x) => x[3] & 2).length, all: items.length };
  const langs = {};
  for (const x of items) langs[x[1]] = (langs[x[1]] ?? 0) + 1;
  console.log(`gdelt headlines: files=${files} missing=${missing} ${JSON.stringify(counts)} langs=${Object.keys(langs).length} ${JSON.stringify(langs)}`);
  return { day: new Date(end).toISOString().slice(0, 10), at: new Date(end + 15 * 60e3).toISOString(), counts, files, missing, items };
}

export async function crawl(run) {
  const data = await collect(run);
  if (!data.items.length || data.files < 150) throw new Error(`only ${data.files} files read; the previous day's file is kept`);
  const body = zlib.gzipSync(JSON.stringify(data), { level: 9 });
  const { error: be } = await db.storage.createBucket(BUCKET, { public: true });
  if (be && !/exist/i.test(be.message)) throw be;
  for (const p of [`gdelt/${data.day}.json.gz`, "gdelt/latest.json.gz"]) {
    const { error } = await db.storage.from(BUCKET).upload(p, body, { contentType: "application/gzip", upsert: true, cacheControl: "300" });
    if (error) throw error;
  }
  run.inserted = data.items.length;
  console.log(`stored ${BUCKET}/gdelt/${data.day}.json.gz ${(body.length / 1024).toFixed(0)} KB`);
}
