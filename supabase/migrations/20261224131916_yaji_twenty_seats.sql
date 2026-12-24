-- Apply as a single transaction to the Yaji project only. No user payloads are copied.
-- Every existing non-deleted identity counts. Unique positions are the hard limit.
begin;
set local lock_timeout = '5s';
lock table auth.users in share row exclusive mode;
create schema yaji_gate;
revoke all on schema yaji_gate from public;
grant usage on schema yaji_gate to anon, authenticated, supabase_auth_admin;
create table yaji_gate.seats (
  slot smallint primary key check(slot between 1 and 20),
  holder uuid unique not null references auth.users(id) on delete cascade
);
revoke all on yaji_gate.seats from public, anon, authenticated;
alter table yaji_gate.seats enable row level security;
alter table yaji_gate.seats force row level security;
grant select(slot) on yaji_gate.seats to anon, authenticated;
create policy seat_numbers on yaji_gate.seats for select to anon,authenticated using(true);
grant select, insert, delete on yaji_gate.seats to supabase_auth_admin;
create policy reserve_seat on yaji_gate.seats for all to supabase_auth_admin using(true) with check(true);
-- Abort installation rather than discard an account if already over the requested limit.
insert into yaji_gate.seats(slot,holder)
select row_number() over(order by id), id from auth.users where deleted_at is null;

create function yaji_gate.assign_seat()
returns trigger language plpgsql security invoker set search_path='' as $fn$
declare
  n integer;
begin
  if new.deleted_at is not null then
    delete from yaji_gate.seats where holder=new.id;
    return new;
  end if;
  if tg_op='UPDATE' and old.deleted_at is null then return new; end if;
  -- Concurrent transactions contend on a unique index, never on an unlocked COUNT.
  -- A failed signup rolls back the seat together with the Auth row.
  for n in 1..20 loop
    insert into yaji_gate.seats(slot,holder) values(n,new.id)
      on conflict(slot) do nothing;
    if found then return new; end if;
  end loop;
  raise exception using errcode='P0001', message='yaji_capacity_reached';
end;
$fn$;
revoke all on function yaji_gate.assign_seat() from public,anon,authenticated;
grant execute on function yaji_gate.assign_seat() to supabase_auth_admin;
create trigger yaji_seat_after_signup after insert or update of deleted_at on auth.users
  for each row execute function yaji_gate.assign_seat();

create function public.yaji_capacity()
returns jsonb language sql stable security invoker set search_path=''
as $fn$ select jsonb_build_object('total',20, 'remaining',20-count(slot))
  from yaji_gate.seats $fn$;
revoke all on function public.yaji_capacity() from public;
grant execute on function public.yaji_capacity() to anon, authenticated;
notify pgrst,'reload schema';
commit;
