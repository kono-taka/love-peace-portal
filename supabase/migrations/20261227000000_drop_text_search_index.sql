-- The full-text index is not used by the site or the crawlers (search_entries is never called),
-- and by subtraction it held most of ~280 of the database's 434 MB on 2026-12-27 (free plan: 500 MB
-- for the whole organization). Run by hand in the SQL Editor. To search again, create it as in
-- 20261130000000_init.sql.
drop index if exists public.entry_texts_search;
-- Then, as its own statement, remove the files PGroonga kept for it:
--   select pgroonga_vacuum();
