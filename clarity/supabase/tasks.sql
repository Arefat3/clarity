-- Run once after schema.sql. No existing rows are removed.
begin;
create table public.tasks (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 120),
  subject text not null check (char_length(trim(subject)) between 1 and 40),
  goal integer not null check (goal between 1 and 99),
  created_at timestamptz not null default now()
);
create index tasks_owner_date on public.tasks(user_id, created_at desc);
alter table public.tasks enable row level security;
revoke all on public.tasks from anon, authenticated, public;
grant select, insert, delete on public.tasks to authenticated;
create policy own_tasks on public.tasks for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

alter table public.focus_sessions add column task_id uuid references public.tasks(id) on delete set null;
create index sessions_task on public.focus_sessions(task_id);
alter policy add_own_sessions on public.focus_sessions with check (
  (select auth.uid()) = user_id and
  (task_id is null or exists (select 1 from public.tasks t
    where t.id = task_id and t.user_id = (select auth.uid())))
);
-- Count the full history even when the client only loads 500 recent sessions.
create view public.study_plan with (security_invoker = true) as
select t.*, count(s.id)::integer as finished
from public.tasks t left join public.focus_sessions s on s.task_id = t.id and s.completed
group by t.id;
revoke all on public.study_plan from public, anon, authenticated;
grant select on public.study_plan to authenticated;

alter table public.notes add column subject text not null default ''
  check (char_length(subject) <= 40);
grant update(subject) on public.notes to authenticated;
commit;
