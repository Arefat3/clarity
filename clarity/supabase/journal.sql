-- Apply once to a Clarity project.
begin;
create table public.journal_entries (
  user_id uuid not null references auth.users(id) on delete cascade,
  id date not null,
  reflection text not null default '' check (char_length(reflection) <= 1500),
  tomorrow text not null default '' check (char_length(tomorrow) <= 500),
  rest smallint not null default 0 check (rest between 0 and 3),
  move smallint not null default 0 check (move between 0 and 3),
  screen smallint not null default 0 check (screen between 0 and 3),
  pause smallint not null default 0 check (pause between 0 and 3),
  primary key (user_id, id)
);
alter table public.journal_entries enable row level security;
revoke all on public.journal_entries from public, anon, authenticated;
grant select, insert, update, delete on public.journal_entries to authenticated;
create policy own_entries on public.journal_entries for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;

-- Custom habits. This section also upgrades the original journal.
begin;
alter table public.journal_entries add column ratings jsonb not null default '{}'
  check (jsonb_typeof(ratings) = 'object');
create table public.journal_habits (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id,id)
);
create unique index habit_names on public.journal_habits(user_id,lower(btrim(name)));
alter table public.journal_habits enable row level security;
revoke all on public.journal_habits from public, anon, authenticated;
grant select, insert, update on public.journal_habits to authenticated;
create policy own_habits on public.journal_habits for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;
