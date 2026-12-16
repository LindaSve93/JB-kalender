-- =============================================================
--  Julebrus-kalenderen – databaseoppsett for Supabase
--  Lim inn alt dette i Supabase → SQL Editor → New query → Run
-- =============================================================

create table if not exists public.ratings (
  id            bigint generated always as identity primary key,
  -- Luke 25 og 26 er bonuslukene
  luke          smallint not null check (luke between 1 and 26),
  navn          text     not null check (char_length(trim(navn)) between 1 and 40),
  -- Navnet i små bokstaver, brukes for å hindre flere ratinger fra samme navn
  navn_key      text generated always as (lower(trim(navn))) stored,
  smak          smallint not null check (smak between 1 and 6),
  lukt          smallint not null check (lukt between 1 and 6),
  farge         smallint not null check (farge between 1 and 6),
  sprudle       smallint not null check (sprudle between 1 and 6),
  etikett       smallint not null check (etikett between 1 and 6),
  julestemning  smallint not null check (julestemning between 1 and 6),
  total         smallint generated always as
                  (smak + lukt + farge + sprudle + etikett + julestemning) stored,
  opprettet     timestamptz not null default now(),
  oppdatert     timestamptz not null default now(),
  -- Ett navn kan bare ha én rating per luke (men kan oppdatere den)
  constraint en_rating_per_navn unique (luke, navn_key)
);

-- Valgfri kommentar (en oneliner) til hver rating. Trygt å kjøre også om tabellen finnes fra før.
alter table public.ratings add column if not exists kommentar text
  check (kommentar is null or char_length(kommentar) <= 100);

-- Bonuslukene lagres som luke 25 og 26. Tabeller laget før de kom godtar færre luker, så regelen byttes ut.
alter table public.ratings drop constraint if exists ratings_luke_check;
alter table public.ratings add constraint ratings_luke_check check (luke between 1 and 26);

-- Tilgangsregler: alle med nettsiden kan lese, legge inn og oppdatere – ikke slette.
alter table public.ratings enable row level security;

drop policy if exists "alle kan lese" on public.ratings;
create policy "alle kan lese" on public.ratings
  for select to anon, authenticated using (true);

drop policy if exists "alle kan legge inn" on public.ratings;
create policy "alle kan legge inn" on public.ratings
  for insert to anon, authenticated with check (true);

drop policy if exists "alle kan oppdatere" on public.ratings;
create policy "alle kan oppdatere" on public.ratings
  for update to anon, authenticated using (true) with check (true);

grant select, insert, update on public.ratings to anon, authenticated;
