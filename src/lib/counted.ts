import songRiver from "../../public/data/song-river.json";

// Traces that are counted at their source but not stored row by row (たか 2026-12-01: a
// trace is any counted instance of people caring about LOVE & PEACE, stored or not).
// Exposed to the top page as COUNTED so its dot field and total can include them.
//   songs: MusicBrainz release groups with love/peace in the title (scripts/song-river.mjs)
//          total = every match, byYear = matches by year of first release (the rest have no year)
type SongRiver = { fetched_at: string; total: { all: number | null }; years: Record<string, { love: number | null; peace: number | null }> };

const sr = songRiver as unknown as SongRiver;
export const COUNTED = {
  songs: {
    total: sr.total.all ?? 0,
    asof: sr.fetched_at,
    byYear: Object.fromEntries(Object.entries(sr.years).map(([y, v]) => [y, (v.love ?? 0) + (v.peace ?? 0)])),
  },
};
