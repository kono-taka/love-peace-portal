// Dictionary headings for the name-ordered list: the letter a name is filed under.
//   Latin: the base letter (É → E); kana: the row of the gojūon (ガ → か); digits: 0–9;
//   Han characters: 漢 (their readings are not known); Hangul: 한; other scripts: the first letter;
//   anything else: #. The same rule is in the page (tfHead in template2.html).
const ROWS: [number, string][] = [
  [0x3041, "あ"], [0x304b, "か"], [0x3055, "さ"], [0x305f, "た"], [0x306a, "な"],
  [0x306f, "は"], [0x307e, "ま"], [0x3083, "や"], [0x3089, "ら"], [0x308e, "わ"],
];
export function headOf(name: string): string {
  const s = name.normalize("NFKC").replace(/^[\s"'“”‘’「」『』（）()\[\]【】《》〈〉«»¡¿.,:;!?・…\-–—~〜*#]+/u, "");
  const ch = [...s][0];
  if (!ch) return "#";
  const base = ch.normalize("NFD")[0];
  if (/[a-z]/i.test(base)) return base.toUpperCase();
  if (/\d/.test(ch)) return "0–9";
  let c = ch.codePointAt(0)!;
  if (c >= 0x30a1 && c <= 0x30f6) c -= 0x60; // katakana → hiragana
  if (c === 0x3094) return "あ"; // ゔ is read as う
  if (c >= 0x3041 && c <= 0x3096) {
    let h = "あ";
    for (const [from, row] of ROWS) if (c >= from) h = row;
    return h;
  }
  if (/\p{Script=Han}/u.test(ch)) return "漢";
  if (/\p{Script=Hangul}/u.test(ch)) return "한";
  if (/\p{L}/u.test(ch)) return ch.toLocaleUpperCase();
  return "#";
}

// Order of headings: A–Z, the kana rows, 漢, 한, other scripts (by their letter), 0–9, #.
const KANA = ROWS.map((r) => r[1]);
export function headRank(h: string): number {
  if (/^[A-Z]$/.test(h)) return h.charCodeAt(0) - 65;
  const k = KANA.indexOf(h);
  if (k >= 0) return 100 + k;
  if (h === "漢") return 200;
  if (h === "한") return 210;
  if (h === "0–9") return 3e6;
  if (h === "#") return 4e6;
  return 1000 + h.codePointAt(0)!;
}
// Headings in list order with the position of their first name and how many names they hold.
// A heading met again later (the collator may file a few names elsewhere) is counted with its first run.
export function headings(names: string[]): [string, number, number][] {
  const out: [string, number, number][] = [];
  const at = new Map<string, number>();
  names.forEach((n, i) => {
    const h = headOf(n);
    const k = at.get(h);
    if (k === undefined) { at.set(h, out.length); out.push([h, i, 1]); }
    else out[k][2]++;
  });
  return out;
}
