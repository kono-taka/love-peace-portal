-- People named by collected records (author, composer, lyricist, performer, creator,
-- director, founder, award winner, participant). Humans only (Wikidata P31 = Q5).
-- One compact row per person, for the names roll. Decided by たか 2026-11-30.
create table people (
  qid           text primary key,             -- Wikidata id, e.g. 'Q42'
  label         text not null,                -- name in the person's own language when known (P1559), else English, else any label
  lang          text not null,                -- language of label
  roles         text[] not null default '{}', -- author, composer, lyricist, performer, creator, director, founder, winner, participant
  first_seen_at timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table people enable row level security;
create policy read_all on people for select using (true);
grant select on people to anon, authenticated;
grant all on people to service_role;
