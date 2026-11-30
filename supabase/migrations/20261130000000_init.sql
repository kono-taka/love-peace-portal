-- LOVE & PEACE PORTAL — initial schema
--
-- Principles reflected here:
--   * No ranking or evaluation columns. Ordering only by objective axes
--     (time, counts, media type, first_seen_at).
--   * No country/region grouping columns. A place is a point (lat/lon) and a
--     free-text place name only, never a bucket to count by.
--   * Every entry is verifiable: sources, and for each image its licence,
--     author, original URL and when the rights were checked.
--   * Crawling is endless: every row carries a stable `source_key` so that
--     recurring crawls upsert instead of duplicating, and every run is logged.

create extension if not exists pgroonga;   -- multilingual full-text (CJK, Arabic, …)
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- Languages (open-ended; add rows to add languages)
-- ---------------------------------------------------------------------------
create table languages (
  code        text primary key,            -- BCP 47: ja, en, zh, ko, es, fr, pt, ar …
  native_name text not null,               -- shown in its own script in the switcher
  dir         text not null default 'ltr' check (dir in ('ltr','rtl')),
  sort_order  int  not null default 0,
  enabled     boolean not null default true
);

insert into languages (code, native_name, dir, sort_order) values
  ('ja','日本語','ltr',1), ('en','English','ltr',2), ('zh','中文','ltr',3),
  ('ko','한국어','ltr',4), ('es','Español','ltr',5), ('fr','Français','ltr',6),
  ('pt','Português','ltr',7), ('ar','العربية','rtl',8);

-- ---------------------------------------------------------------------------
-- Categories (minimal; optional on entries) and media types (required)
-- ---------------------------------------------------------------------------
create table categories (
  key        text primary key,               -- research, history, thought, …
  sort_order int not null default 0
);
create table category_labels (
  category_key text references categories(key) on delete cascade,
  lang         text references languages(code) on delete cascade,
  label        text not null,
  primary key (category_key, lang)
);

insert into categories (key, sort_order) values
  ('research',1),('history',2),('thought',3),('person',4),('music',5),('art',6),
  ('place',7),('org',8),('treaty',9),('day',10),('words',11),('symbol',12),
  ('edu',13),('sport',14),('law',15),('everyday',16),('survey',17),('observe',18);

create type media_type as enum
  ('text','person','audio','place','org','event','image','video','post');

create type entry_status as enum ('unverified','verified','hidden');

-- ---------------------------------------------------------------------------
-- Entries
-- ---------------------------------------------------------------------------
create table entries (
  id             uuid primary key default gen_random_uuid(),
  source_key     text not null unique,       -- e.g. 'wikidata:Q42', 'seed:0001', 'x:1789…'
  media          media_type not null,
  category       text references categories(key),
  -- time: the main axis. Years may be negative (BCE).
  year_start     int,
  year_end       int,
  date_start     date,                       -- when known to the day
  approx         boolean not null default false,
  -- place: a point, never a region bucket
  lat            double precision,
  lon            double precision,
  place_name     text,
  wikidata_id    text unique,
  status         entry_status not null default 'unverified',
  first_seen_at  timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  raw            jsonb                        -- original payload from the crawler, for audit
);
create index entries_year_idx      on entries (year_start);
create index entries_category_idx  on entries (category, year_start);
create index entries_media_idx     on entries (media, year_start);
create index entries_first_seen    on entries (first_seen_at desc);

-- Per-language text. `is_original` marks the language the source was written
-- in; `translated_by` records machine/human translation for transparency.
create table entry_texts (
  entry_id      uuid references entries(id) on delete cascade,
  lang          text references languages(code),
  title         text not null,
  summary       text,
  is_original   boolean not null default false,
  translated_by text check (translated_by in ('human','machine')),
  updated_at    timestamptz not null default now(),
  primary key (entry_id, lang)
);
create index entry_texts_search on entry_texts
  using pgroonga ((array[title, coalesce(summary,'')]));

-- ---------------------------------------------------------------------------
-- Sources (verifiability)
-- ---------------------------------------------------------------------------
create table sources (
  id           bigint generated always as identity primary key,
  entry_id     uuid not null references entries(id) on delete cascade,
  url          text not null,
  title        text,
  publisher    text,
  kind         text not null default 'reference'
               check (kind in ('original','reference','dataset','archive')),
  method       text,                        -- how it was collected: 'crawler:wikidata', 'manual', …
  accessed_at  timestamptz not null default now(),
  unique (entry_id, url)
);

-- ---------------------------------------------------------------------------
-- Images & other media files, with rights information
-- ---------------------------------------------------------------------------
create table assets (
  id             uuid primary key default gen_random_uuid(),
  entry_id       uuid not null references entries(id) on delete cascade,
  kind           text not null default 'image' check (kind in ('image','audio','video')),
  original_url   text not null,             -- file page at the source (e.g. Commons)
  file_url       text,                      -- direct file URL at the source, for display
  storage_path   text,                      -- copy in Supabase Storage, when rights allow
  width          int,
  height         int,
  license        text not null,             -- SPDX-ish: 'CC-BY-SA-4.0', 'CC0-1.0', 'PD', …
  license_url    text,
  author         text,
  credit_line    text,                      -- exact attribution text to display
  rights_status  text not null default 'pending'
                 check (rights_status in ('pending','ok','rejected')),
  rights_checked_at timestamptz,
  sort_order     int not null default 0,
  unique (entry_id, original_url)
);

-- ---------------------------------------------------------------------------
-- Links between entries (feeds the top-page network)
-- ---------------------------------------------------------------------------
create table relations (
  from_id  uuid references entries(id) on delete cascade,
  to_id    uuid references entries(id) on delete cascade,
  kind     text not null,                   -- 'influenced', 'same_source', 'award', 'located_near' …
  source_url text,
  primary key (from_id, to_id, kind)
);

-- ---------------------------------------------------------------------------
-- External mentions (X, note, Discord …) — linked and counted, not copied
-- ---------------------------------------------------------------------------
create table mentions (
  id         bigint generated always as identity primary key,
  platform   text not null,
  url        text not null unique,
  posted_at  timestamptz,
  lang       text,
  entry_id   uuid references entries(id) on delete set null,
  first_seen_at timestamptz not null default now()
);
create index mentions_platform_time on mentions (platform, posted_at);

-- Interest over time (search trends, pageviews, mention counts …)
create table metrics_daily (
  metric  text not null,                    -- 'wikipedia_pageviews', 'mentions:x', …
  subject text not null,                    -- entry id, keyword, or '*'
  day     date not null,
  value   bigint not null,
  primary key (metric, subject, day)
);

-- ---------------------------------------------------------------------------
-- Crawling: registry of sources and a log of every run
-- ---------------------------------------------------------------------------
create table crawl_sources (
  key          text primary key,            -- 'wikidata:nobel-peace', 'commons:images' …
  description  text,
  enabled      boolean not null default true,
  cursor       jsonb,                       -- where the last run stopped (for incremental runs)
  last_run_at  timestamptz
);

create table crawl_runs (
  id          bigint generated always as identity primary key,
  source_key  text not null references crawl_sources(key),
  mode        text not null default 'incremental' check (mode in ('full','incremental')),
  started_at  timestamptz not null default now(),
  finished_at timestamptz,
  status      text not null default 'running' check (status in ('running','ok','error')),
  fetched     int not null default 0,
  inserted    int not null default 0,
  updated     int not null default 0,
  error       text
);

-- ---------------------------------------------------------------------------
-- Public read access (Row Level Security). Writes only with the service role.
-- ---------------------------------------------------------------------------
alter table languages       enable row level security;
alter table categories      enable row level security;
alter table category_labels enable row level security;
alter table entries         enable row level security;
alter table entry_texts     enable row level security;
alter table sources         enable row level security;
alter table assets          enable row level security;
alter table relations       enable row level security;
alter table mentions        enable row level security;
alter table metrics_daily   enable row level security;
alter table crawl_sources   enable row level security;
alter table crawl_runs      enable row level security;

create policy read_all on languages       for select using (true);
create policy read_all on categories      for select using (true);
create policy read_all on category_labels for select using (true);
create policy read_all on metrics_daily   for select using (true);
create policy read_all on crawl_runs      for select using (true);
create policy read_visible on entries     for select using (status <> 'hidden');
create policy read_visible on entry_texts for select using (
  exists (select 1 from entries e where e.id = entry_id and e.status <> 'hidden'));
create policy read_visible on sources     for select using (
  exists (select 1 from entries e where e.id = entry_id and e.status <> 'hidden'));
create policy read_ok on assets           for select using (rights_status = 'ok');
create policy read_all on relations       for select using (true);
create policy read_all on mentions        for select using (true);

-- ---------------------------------------------------------------------------
-- Helpers for the site
-- ---------------------------------------------------------------------------
-- Totals by century for the top-page time bars.
create view entry_counts_by_century with (security_invoker = on) as
  select floor(year_start / 100.0)::int as century, count(*) as n
  from entries where status <> 'hidden' and year_start is not null
  group by 1;

-- Full-text search across all languages; returns entry ids ordered by time.
create function search_entries(q text, lim int default 50, off int default 0)
returns setof entries language sql stable security invoker as $$
  select e.* from entries e
  where e.status <> 'hidden'
    and exists (select 1 from entry_texts t
                where t.entry_id = e.id
                  and array[t.title, coalesce(t.summary,'')] &@~ q)
  order by e.year_start nulls last, e.id
  limit lim offset off;
$$;

-- ---------------------------------------------------------------------------
-- Explicit API grants (the project does not grant new tables automatically).
-- The site (anon) may only read; crawlers use service_role.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function search_entries(text, int, int) to anon, authenticated, service_role;
