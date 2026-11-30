-- Requests to remove an image (or other content) shown on the portal.
-- The site (anon key) may only insert; nobody reads these through the public API.
create table removal_requests (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  page_url    text not null check (char_length(page_url) between 8 and 2000),   -- the page or image concerned
  role        text check (role in ('owner','rights_holder','depicted','other')),
  name        text check (char_length(name) <= 200),
  email       text not null check (char_length(email) between 3 and 320),
  message     text check (char_length(message) <= 4000),
  lang        text check (char_length(lang) <= 8),
  status      text not null default 'new' check (status in ('new','done','declined')),
  handled_at  timestamptz,
  notified_at timestamptz,                  -- when a GitHub issue was opened for it
  note        text
);
alter table removal_requests enable row level security;
create policy removal_requests_insert on removal_requests for insert to anon
  with check (status = 'new' and handled_at is null and notified_at is null and note is null);
grant insert on removal_requests to anon;
grant select, update on removal_requests to service_role;
