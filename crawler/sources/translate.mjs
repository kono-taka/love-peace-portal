// Machine translation of collected quotations with DeepL's free tier (たか 2026-11-30:
// free tier only). The free tier is a one-time credit (about 1,000,000 characters), not
// a monthly allowance. Stored as entry_texts with translated_by = 'machine', so the site
// labels them. Never exceeds the credit: the remaining characters are read from DeepL
// before every batch, and the run stops before a batch would cross it. Once the credit
// is used up the source only reads usage and translates nothing.
// Order: ja for every quote not already in Japanese, then en, then zh.
// A quote already in the target language, or already translated into it, is skipped.
import { db, sleep, UA, scope } from "../lib.mjs";

const API = "https://api-free.deepl.com/v2";
const TARGETS = [["ja", "JA"], ["en", "EN-US"], ["zh", "ZH-HANS"]];
const MARGIN = 5000; // characters kept unused below the monthly limit

async function deepl(path, init = {}) {
  const res = await fetch(`${API}${path}`, { ...init, headers: { "Authorization": `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`, "User-Agent": UA, "Content-Type": "application/json", ...init.headers } });
  if (!res.ok) throw new Error(`DeepL ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}
async function remaining() {
  const u = await deepl("/usage");
  if (!u.character_limit) return 0; // no credit on this key
  return u.character_limit - u.character_count - MARGIN;
}

export async function crawl(run) {
  if (!process.env.DEEPL_API_KEY) { console.warn("skip translation: DEEPL_API_KEY not set"); return; }
  const quotes = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await scope(run, db.from("entries").select("id, entry_texts(lang,title,is_original)"))
      .like("source_key", "wikiquote:%").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    quotes.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  let left;
  try { left = await remaining(); } catch (e) { console.warn(`skip translation: ${e.message.slice(0, 80)}`); return; }
  console.log(`translation: ${quotes.length} quotes, ${Math.max(0, left)} characters of credit left`);
  if (left <= 0) return;
  for (const [lang, code] of TARGETS) {
    const todo = quotes.flatMap((q) => {
      const o = q.entry_texts.find((t) => t.is_original) ?? q.entry_texts[0];
      if (!o || o.lang === lang || q.entry_texts.some((t) => t.lang === lang)) return [];
      return [{ id: q.id, text: o.title }];
    });
    let done = 0;
    for (let i = 0; i < todo.length; i += 40) {
      const batch = todo.slice(i, i + 40);
      const chars = batch.reduce((n, b) => n + b.text.length, 0);
      left = await remaining();
      if (chars > left) {
        console.log(`translation: stopping at ${lang} (${done}/${todo.length} done); credit left ${Math.max(0, left)}`);
        return;
      }
      let j;
      try {
        j = await deepl("/translate", { method: "POST", body: JSON.stringify({ text: batch.map((b) => b.text), target_lang: code }) });
      } catch (e) {
        // 456 = quota exceeded, 403 = key rejected: stop quietly, nothing more to do.
        if (/DeepL (456|403)/.test(e.message)) { console.warn(`translation stopped: ${e.message.slice(0, 80)}`); return; }
        throw e;
      }
      const rows = batch.map((b, k) => ({ entry_id: b.id, lang, title: j.translations[k].text, summary: null, is_original: false, translated_by: "machine" }));
      const { error } = await db.from("entry_texts").upsert(rows, { onConflict: "entry_id,lang" });
      if (error) throw error;
      done += rows.length;
      run.inserted += rows.length;
      await sleep(500);
    }
    console.log(`translation: ${lang} ${done} new`);
  }
}
