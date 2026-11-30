// Machine translation of collected quotations with DeepL API Free (たか 2026-11-30:
// free tier only). Stored as entry_texts with translated_by = 'machine', so the site
// labels them. Never exceeds the free quota: the remaining characters are read from
// DeepL before every batch, and the run stops before a batch would cross it.
// Order: ja for every quote not already in Japanese, then en, zh, ko, es, fr, pt, ar.
// A quote already in the target language, or already translated into it, is skipped.
import { db, sleep, UA } from "../lib.mjs";

const API = "https://api-free.deepl.com/v2";
const TARGETS = [["ja", "JA"], ["en", "EN-US"], ["zh", "ZH-HANS"], ["ko", "KO"], ["es", "ES"], ["fr", "FR"], ["pt", "PT-BR"], ["ar", "AR"]];
const MARGIN = 5000; // characters kept unused below the monthly limit

async function deepl(path, init = {}) {
  const res = await fetch(`${API}${path}`, { ...init, headers: { "Authorization": `DeepL-Auth-Key ${process.env.DEEPL_API_KEY}`, "User-Agent": UA, "Content-Type": "application/json", ...init.headers } });
  if (!res.ok) throw new Error(`DeepL ${res.status} ${(await res.text()).slice(0, 200)}`);
  return res.json();
}
async function remaining() {
  const u = await deepl("/usage");
  return u.character_limit - u.character_count - MARGIN;
}

export async function crawl(run) {
  if (!process.env.DEEPL_API_KEY) { console.warn("skip translation: DEEPL_API_KEY not set"); return; }
  const quotes = [];
  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { data, error } = await db.from("entries").select("id, entry_texts(lang,title,is_original)")
      .like("source_key", "wikiquote:%").gt("id", after).order("id").limit(1000);
    if (error) throw error;
    quotes.push(...data);
    if (data.length < 1000) break;
    after = data[data.length - 1].id;
  }
  let left = await remaining();
  console.log(`translation: ${quotes.length} quotes, ${left} characters available this month`);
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
        console.log(`translation: stopping at ${lang} (${done}/${todo.length} done); ${left} characters left this month`);
        return;
      }
      const j = await deepl("/translate", { method: "POST", body: JSON.stringify({ text: batch.map((b) => b.text), target_lang: code }) });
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
