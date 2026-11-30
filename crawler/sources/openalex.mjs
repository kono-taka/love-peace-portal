// OpenAlex: scholarly works whose title mentions peace (and close terms).
// Full mode walks everything with a cursor; incremental mode only asks for works
// updated since the last successful run (stored in crawl_sources.cursor).
// Titles only (no abstracts) to keep the database small. OpenAlex data is CC0.
import { getJSON, getCursor, sleep, upsertMany } from "../lib.mjs";
import { LANGS } from "./wikidata.mjs";

const TERMS = ["peace", "peacebuilding", "peacekeeping", "peacemaking", "nonviolence", "nonviolent", "pacifism", "pacifist"];
const SELECT = "id,doi,display_name,publication_year,publication_date,language,primary_location,authorships";

function toEntry(w) {
  const lang = LANGS.includes(w.language) ? w.language : null;
  if (!lang || !w.display_name) return null;
  const id = w.id.split("/").pop();
  const url = w.doi ?? w.id;
  return {
    source_key: `openalex:${id}`,
    media: "text",
    category: "research",
    year_start: w.publication_year ?? null,
    date_iso: w.publication_date && w.publication_date.startsWith(String(w.publication_year)) ? w.publication_date : w.publication_year ? String(w.publication_year) : null,
    date_kind: "published",
    raw: {
      doi: w.doi ?? null,
      venue: w.primary_location?.source?.display_name ?? null,
      authors: (w.authorships ?? []).slice(0, 10).map((a) => a.author?.display_name).filter(Boolean),
    },
    texts: [{ lang, title: w.display_name.slice(0, 1000), summary: null, is_original: true }],
    sources: [{ url, title: w.display_name.slice(0, 300), publisher: w.primary_location?.source?.display_name ?? "OpenAlex", kind: "reference", method: "crawler:openalex" }],
  };
}

export async function crawl(run, key, { mode, limit } = {}) {
  const since = mode === "full" ? null : (await getCursor(key))?.since;
  const started = new Date().toISOString().slice(0, 10);
  let filter = `title.search:${TERMS.join("|")}`;
  if (since) filter += `,from_updated_date:${since}`;
  let cursor = "*";
  let n = 0;
  while (cursor) {
    const r = await getJSON(`https://api.openalex.org/works?filter=${encodeURIComponent(filter)}&per-page=200&cursor=${encodeURIComponent(cursor)}&select=${SELECT}`);
    await upsertMany(run, (r.results ?? []).map(toEntry).filter(Boolean));
    run.fetched += r.results?.length ?? 0;
    n += r.results?.length ?? 0;
    cursor = r.meta?.next_cursor;
    if (limit && n >= limit) break;
    await sleep(150);
  }
  return { since: started };
}
