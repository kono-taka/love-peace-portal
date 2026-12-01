// Dictionary headings for the name-ordered list, in two levels: the writing system a name
// starts in, then the letter it is filed under inside that system.
//   Latin: the base letter (É → E)            Kana: the gojūon row (ガ → か)
//   Hangul: the first consonant (사 → ㅅ)       Cyrillic, Greek, Arabic, Hebrew …: the first letter
//   Han: one heading 漢 (readings are not known yet)   digits and symbols: 0–9 / #
// The same rules are in the page (template2.html).
export type Script = "latin" | "kana" | "han" | "hangul" | "cyrillic" | "greek" | "arabic" | "hebrew" | "devanagari" | "thai" | "other" | "num";

const ROWS: [number, string][] = [
  [0x3041, "あ"], [0x304b, "か"], [0x3055, "さ"], [0x305f, "た"], [0x306a, "な"],
  [0x306f, "は"], [0x307e, "ま"], [0x3083, "や"], [0x3089, "ら"], [0x308e, "わ"],
];
const KANA = ROWS.map((r) => r[1]);
// first consonants of Hangul syllables, doubled ones filed with their single form
const JAMO = "ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ";
const JAMO_ORDER = "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ";
const LEAD = /^[\s"'ʻʼ“”‘’„«»‹›「」『』（）()\[\]【】《》〈〉¡¿.,:;!?・…\-–—~〜*#]+/u;

export function headOf(name: string): [Script, string] {
  const s = name.normalize("NFKC").replace(LEAD, "");
  const ch = [...s][0];
  if (!ch) return ["num", "#"];
  const base = ch.normalize("NFD")[0];
  if (/[a-z]/i.test(base)) return ["latin", base.toUpperCase()];
  if (/\p{Nd}/u.test(ch)) return ["num", "0–9"];
  let c = ch.codePointAt(0)!;
  if (c >= 0x30a1 && c <= 0x30f6) c -= 0x60; // katakana → hiragana
  if (c === 0x3094) return ["kana", "あ"]; // ゔ is read as う
  if (c >= 0x3041 && c <= 0x3096) {
    let h = "あ";
    for (const [from, row] of ROWS) if (c >= from) h = row;
    return ["kana", h];
  }
  if (c >= 0xac00 && c <= 0xd7a3) return ["hangul", JAMO[Math.floor((c - 0xac00) / 588)]];
  if (/\p{Script=Han}/u.test(ch)) return ["han", "漢"];
  if (/\p{Script=Hangul}/u.test(ch)) return ["hangul", "ㅇ"];
  const up = ch.toLocaleUpperCase();
  if (/\p{Script=Latin}/u.test(ch)) return ["latin", up];
  if (/\p{Script=Cyrillic}/u.test(ch)) return ["cyrillic", up];
  if (/\p{Script=Greek}/u.test(ch)) return ["greek", base.toLocaleUpperCase()];
  if (/\p{Script=Arabic}/u.test(ch)) return ["arabic", ch];
  if (/\p{Script=Hebrew}/u.test(ch)) return ["hebrew", ch];
  if (/\p{Script=Devanagari}/u.test(ch)) return ["devanagari", ch];
  if (/\p{Script=Thai}/u.test(ch)) return ["thai", ch];
  if (/\p{L}/u.test(ch)) return ["other", up];
  return ["num", "#"];
}

// The visitor's own writing system comes first, then the rest in a fixed order.
const BASE: Script[] = ["latin", "kana", "han", "hangul", "cyrillic", "greek", "arabic", "hebrew", "devanagari", "thai", "other", "num"];
const OWN: Record<string, Script[]> = { ja: ["kana", "han"], zh: ["han"], ko: ["hangul"], ar: ["arabic"] };
export function scriptOrder(lang: string): Script[] {
  const own = OWN[lang] ?? ["latin"];
  return [...own, ...BASE.filter((s) => !own.includes(s))];
}
export function headRank(lang: string) {
  const order = scriptOrder(lang);
  return ([script, h]: [Script, string]) => {
    const s = order.indexOf(script) * 1e7;
    if (script === "kana") return s + KANA.indexOf(h);
    if (script === "hangul") return s + JAMO_ORDER.indexOf(h);
    if (script === "num") return s + (h === "#" ? 1 : 0);
    return s + h.codePointAt(0)!;
  };
}

// Headings in list order: [script, heading, index of the first name, count].
export function headings(heads: [Script, string][]): [Script, string, number, number][] {
  const out: [Script, string, number, number][] = [];
  const at = new Map<string, number>();
  heads.forEach(([s, h], i) => {
    const k = at.get(s + h);
    if (k === undefined) { at.set(s + h, out.length); out.push([s, h, i, 1]); }
    else out[k][3]++;
  });
  return out;
}
