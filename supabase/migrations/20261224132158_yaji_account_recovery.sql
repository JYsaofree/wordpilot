-- Service-only RPCs. Apply after the seat migration. No direct browser privileges.
begin;
grant usage on schema yaji_gate to service_role;
grant select(slot) on yaji_gate.seats to service_role;
create policy count_for_edge on yaji_gate.seats for select to service_role using(true);
grant execute on function public.yaji_capacity() to service_role;
create table yaji_gate.recovery (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  handle text collate "C" not null check(handle ~ '^[a-zA-Z][a-zA-Z0-9_]{1,23}$'),
  digest text check(digest ~ '^[0-9a-f]{64}$'),
  changed_at timestamptz not null default now()
);
-- Only registration folds case, never authentication or recovery.
create unique index yaji_handle_reserved on yaji_gate.recovery (lower(handle));
create table yaji_gate.budget (
  bucket text primary key,
  window_start timestamptz not null,
  attempts integer not null
);
revoke all on yaji_gate.recovery,yaji_gate.budget from public,anon,authenticated;
grant select,update(digest,changed_at) on yaji_gate.recovery to service_role;
grant select,insert,update,delete on yaji_gate.budget to service_role;
alter table yaji_gate.recovery enable row level security;
alter table yaji_gate.recovery force row level security;
alter table yaji_gate.budget enable row level security;
alter table yaji_gate.budget force row level security;
create policy edge_codes on yaji_gate.recovery for all to service_role using(true) with check(true);
create policy edge_rate on yaji_gate.budget for all to service_role using(true) with check(true);

-- Newly registered names and the original account share one unique namespace.
-- Reserve the handle in the same transaction that creates the Auth user.
grant insert(owner_id,handle) on yaji_gate.recovery to supabase_auth_admin;
create policy reserve_handle on yaji_gate.recovery for insert to supabase_auth_admin
  with check(digest is null);
create function yaji_gate.reserve_name()
returns trigger language plpgsql security invoker set search_path='' as $fn$
begin
  if right(lower(new.email),length('@accounts.yaji.invalid'))='@accounts.yaji.invalid' then
    insert into yaji_gate.recovery(owner_id,handle) values(
      new.id,convert_from(decode(split_part(lower(new.email),'@',1),'hex'),'UTF8'));
  end if;
  return new;
end;
$fn$;
revoke all on function yaji_gate.reserve_name() from public,anon,authenticated;
grant execute on function yaji_gate.reserve_name() to supabase_auth_admin;
create trigger yaji_username_on_insert after insert on auth.users for each row
  execute function yaji_gate.reserve_name();

create function public.yaji_name_owner(p_name text)
returns uuid language sql stable security invoker set search_path='' as $fn$
  select owner_id from yaji_gate.recovery where handle=p_name collate "C"
$fn$;
revoke all on function public.yaji_name_owner(text) from public,anon,authenticated;
grant execute on function public.yaji_name_owner(text) to service_role;
create function public.yaji_name_taken(p_name text)
returns boolean language sql stable security invoker set search_path='' as $fn$
  select exists(select from yaji_gate.recovery where lower(handle)=lower(p_name collate "C"))
$fn$;
revoke all on function public.yaji_name_taken(text) from public,anon,authenticated;
grant execute on function public.yaji_name_taken(text) to service_role;
grant select(owner_id,handle) on yaji_gate.recovery to authenticated;
create policy see_own_handle on yaji_gate.recovery for select to authenticated
  using(owner_id=(select auth.uid()));
create function public.yaji_my_name()
returns text language sql stable security invoker set search_path='' as $fn$
  select handle from yaji_gate.recovery where owner_id=(select auth.uid())
$fn$;
revoke all on function public.yaji_my_name() from public,anon;
grant execute on function public.yaji_my_name() to authenticated;

create function public.yaji_save_code(p_id uuid,p_handle text,p_digest text)
returns boolean language plpgsql security invoker set search_path='' as $fn$
begin
  update yaji_gate.recovery set digest=p_digest,changed_at=now()
    where owner_id=p_id and handle=p_handle;
  return found;
end;
$fn$;
-- The old code is single-use even in a race. The user saves the replacement BEFORE submission.
create function public.yaji_take_code(p_handle text,p_old text,p_new text)
returns uuid language sql security invoker set search_path='' as $fn$
  update yaji_gate.recovery set digest=p_new,changed_at=now()
    where handle=p_handle and digest=p_old and p_new<>p_old returning owner_id
$fn$;
-- A global ceiling backs up per-source moderation. No client IPs or user agents at rest.
create function public.yaji_try_access(p_bucket text,p_join boolean)
returns boolean language plpgsql security invoker set search_path='' as $fn$
declare
  t timestamptz := date_trunc('minute',clock_timestamp());
  b text;
  n int;
begin
  if p_bucket is null or p_bucket !~ '^[a-f0-9]{64}$' then return false; end if;
  delete from yaji_gate.budget where window_start<t-interval '1 day';
  foreach b in array array['all',case when p_join then 'register:' else 'recover:' end||p_bucket] loop
    insert into yaji_gate.budget as v values(b,t,1)
      on conflict(bucket) do update set attempts=case when v.window_start<excluded.window_start
      then 1 else v.attempts+1 end, window_start=greatest(v.window_start,excluded.window_start)
      returning attempts into n;
    if n > (case when b='all' then 60 when p_join then 3 else 8 end) then return false; end if;
  end loop;
  return true;
end;
$fn$;
revoke all on function public.yaji_take_code(text,text,text),public.yaji_save_code(uuid,text,text),
  public.yaji_try_access(text,boolean) from public,anon,authenticated;
grant execute on function public.yaji_take_code(text,text,text),public.yaji_save_code(uuid,text,text),
  public.yaji_try_access(text,boolean) to service_role;
notify pgrst,'reload schema';
commit;
