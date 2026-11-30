-- Dates as ISO 8601 partial strings: "1928-08-27" (day), "1928-08" (month),
-- "1928" (year). BCE uses astronomical year numbering: "-1258".
-- precision and month_day are derived, so "on this day" lookups are an index hit.

alter table entries
  add column date_iso text
    check (date_iso ~ '^-?\d{1,6}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$'),
  add column date_kind text,          -- signed, published, founded, held, born …
  add column date_precision text generated always as (
    case
      when date_iso is null then null
      when date_iso ~ '-\d{2}-\d{2}$' then 'day'
      when date_iso ~ '^-?\d+-\d{2}$' then 'month'
      else 'year'
    end) stored,
  add column month_day text generated always as (
    case when date_iso ~ '-\d{2}-\d{2}$' then right(date_iso, 5) end) stored;

-- Keep year_start consistent with date_iso whenever a date is given.
alter table entries add constraint entries_year_matches_date check (
  date_iso is null or year_start = (substring(date_iso from '^(-?\d+)'))::int);

-- Carry over any day-precision dates already stored, then drop the old column.
update entries set date_iso = to_char(date_start, 'YYYY-MM-DD')
  where date_start is not null and date_iso is null;
alter table entries drop column date_start;

create index entries_month_day_idx on entries (month_day) where month_day is not null;
