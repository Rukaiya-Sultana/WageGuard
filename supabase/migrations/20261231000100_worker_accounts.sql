begin;

create table public.worker_audits (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null,
  created_at timestamptz not null,
  input jsonb not null check (
    jsonb_typeof(input) = 'object'
    and octet_length(input::text) <= 2048
    and input ?& array['period','regular','overtimeHours','overtimeRate','allowances','deductions','actual']
    and input ->> 'period' ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
    and jsonb_typeof(input -> 'regular') = 'number'
    and jsonb_typeof(input -> 'overtimeHours') = 'number'
    and jsonb_typeof(input -> 'overtimeRate') = 'number'
    and jsonb_typeof(input -> 'allowances') = 'number'
    and jsonb_typeof(input -> 'deductions') = 'number'
    and jsonb_typeof(input -> 'actual') = 'number'
    and input - array['period','regular','overtimeHours','overtimeRate','allowances','deductions',
      'actual','expectedDeductions','recordedOvertime','assumedZero','source'] = '{}'::jsonb
  ),
  completed_actions text[] not null default '{}' check (
    cardinality(completed_actions) <= 6 and
    completed_actions <@ array['missing','overtime','deductions','payment','preserve','assistance']
  ),
  primary key (user_id, id)
);

create index worker_audits_owner_date on public.worker_audits (user_id, created_at desc);
alter table public.worker_audits enable row level security;
revoke all on public.worker_audits from public, anon, authenticated;
grant select, insert, update, delete on public.worker_audits to authenticated;
create policy worker_audits_select on public.worker_audits for select to authenticated using ((select auth.uid()) = user_id);
create policy worker_audits_insert on public.worker_audits for insert to authenticated with check ((select auth.uid()) = user_id);
create policy worker_audits_update on public.worker_audits for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy worker_audits_delete on public.worker_audits for delete to authenticated using ((select auth.uid()) = user_id);

create function public.set_worker_action(audit_id uuid, action_name text, is_checked boolean)
returns boolean language sql security invoker set search_path = ''
as $$
  with updated as (
    update public.worker_audits
    set completed_actions = case when is_checked
      then array_append(array_remove(completed_actions, action_name), action_name)
      else array_remove(completed_actions, action_name) end
    where user_id = (select auth.uid()) and id = audit_id
    returning 1
  ) select exists(select 1 from updated);
$$;
revoke all on function public.set_worker_action(uuid, text, boolean) from public, anon;
grant execute on function public.set_worker_action(uuid, text, boolean) to authenticated;

create table public.advisor_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  usage_day date not null,
  used_today integer not null,
  used_in_window integer not null,
  window_start timestamptz not null
);
alter table public.advisor_usage enable row level security;
revoke all on public.advisor_usage from public, anon, authenticated;

create function public.consume_advisor_quota() returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  today date := (now() at time zone 'UTC')::date;
  minute_start timestamptz := date_trunc('minute', now());
begin
  if caller is null then return false; end if;
  insert into public.advisor_usage as a values (caller, today, 1, 1, minute_start)
  on conflict (user_id) do update set
    usage_day = today,
    used_today = case when a.usage_day = today then a.used_today + 1 else 1 end,
    used_in_window = case when a.window_start = minute_start then a.used_in_window + 1 else 1 end,
    window_start = minute_start
  where (a.usage_day <> today or a.used_today < 20)
    and (a.window_start <> minute_start or a.used_in_window < 4);
  return found;
end;
$$;
revoke all on function public.consume_advisor_quota() from public, anon;
grant execute on function public.consume_advisor_quota() to authenticated;

commit;
