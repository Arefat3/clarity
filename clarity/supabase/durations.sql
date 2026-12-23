-- Apply once to an existing Clarity database. Keep all rows and ownership policies.
begin;
do $$
declare old_round text;
begin
  select conname into strict old_round from pg_constraint
    where conrelid = 'public.focus_sessions'::regclass and contype = 'c'
    and pg_get_constraintdef(oid) like '%cycle_round%'
    and pg_get_constraintdef(oid) like '%minutes = 25%';
  execute format('alter table public.focus_sessions drop constraint %I', old_round);
end $$;
alter table public.focus_sessions
  drop constraint focus_sessions_minutes_check,
  add constraint focus_sessions_minutes_check check (minutes between 1 and 180),
  add constraint focus_sessions_cycle_round_check check (cycle_round between 1 and 4);
commit;
