-- Frozen copy of the original schema. Do not update it alongside schema.sql.
begin;
create table public.notes (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create table public.focus_sessions (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  task text not null check (char_length(task) <= 120),
  minutes integer not null check (minutes in (15,25,45,60)),
  seconds integer not null check (seconds between 0 and minutes * 60),
  completed boolean not null,
  cycle_round integer check (cycle_round is null or (cycle_round between 1 and 4 and minutes = 25)),
  ended_at timestamptz not null,
  check (completed = (seconds = minutes * 60))
);
create index notes_owner_date on public.notes(user_id,created_at desc);
create index sessions_owner_date on public.focus_sessions(user_id,ended_at desc);
alter table public.notes enable row level security;
alter table public.focus_sessions enable row level security;
revoke all on public.notes, public.focus_sessions from anon, authenticated, public;
grant select, insert, delete on public.notes to authenticated;
grant update(body) on public.notes to authenticated;
grant select, insert on public.focus_sessions to authenticated;
create policy own_notes on public.notes for all to authenticated
 using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy read_own_sessions on public.focus_sessions for select to authenticated
 using ((select auth.uid()) = user_id);
create policy add_own_sessions on public.focus_sessions for insert to authenticated
 with check ((select auth.uid()) = user_id);
commit;
