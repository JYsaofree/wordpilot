-- Yaji sync v1. Hosted Postgres with Supabase Auth. One-time schema for an empty project.
-- Public RPCs run as the caller. Keep yaji_private outside the Data API's exposed schemas.
create schema yaji_private;
revoke all on schema yaji_private from public, anon, authenticated;
grant usage on schema yaji_private to authenticated;

create table yaji_private.clocks (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  rev bigint not null default 0 check (rev between 0 and 9007199254740991),
  item_count integer not null default 0 check (item_count between 0 and 50000),
  payload_bytes bigint not null default 0 check (payload_bytes between 0 and 8388608),
  touched date not null default (timezone('UTC',now())::date)
);

create table yaji_private.entries (
  owner_id uuid not null references yaji_private.clocks(owner_id) on delete cascade,
  kind text not null check (kind in ('card','note','star','custom','day','setting','session')),
  item_key text not null check (char_length(item_key) between 1 and 160),
  payload jsonb,
  rev bigint not null check (rev > 0),
  changed_at timestamptz not null default now(),
  primary key (owner_id,kind,item_key),
  unique(owner_id,rev)
);

-- A durable high-water mark per installation makes a lost HTTP response safe to retry.
create table yaji_private.writers (
  owner_id uuid not null references yaji_private.clocks(owner_id) on delete cascade,
  device_id uuid not null,
  last_seq bigint not null check (last_seq between 1 and 9007199254740991),
  fingerprint bytea not null,
  ack jsonb not null,
  primary key(owner_id,device_id)
);

create table yaji_private.snapshots (
  owner_id uuid not null references yaji_private.clocks(owner_id) on delete cascade,
  rev bigint not null,
  created_at timestamptz not null default now(),
  reason text not null check (reason in ('manual','daily')),
  items jsonb not null check (jsonb_typeof(items)='array'),
  primary key (owner_id,rev)
);

-- Never accept a user identifier from the client or authorize through editable metadata.
do $setup$
declare rel text;
begin
  foreach rel in array array['clocks','entries','writers','snapshots'] loop
    execute format('alter table yaji_private.%I enable row level security',rel);
    execute format('alter table yaji_private.%I force row level security',rel);
    execute format('revoke all on table yaji_private.%I from public, anon, authenticated',rel);
    execute format('grant select, insert, update on table yaji_private.%I to authenticated',rel);
    execute format($p$
      create policy own_rows on yaji_private.%I for all to authenticated
      using (owner_id=(select auth.uid()) and (select coalesce(auth.jwt()->>'is_anonymous','false'))='false')
      with check (owner_id=(select auth.uid()) and (select coalesce(auth.jwt()->>'is_anonymous','false'))='false')
    $p$,rel);
  end loop;
end
$setup$;
grant delete on yaji_private.snapshots to authenticated;
revoke update on yaji_private.snapshots from authenticated;

create function yaji_private.require_account() returns uuid
language plpgsql stable security invoker set search_path='' as $$
declare u uuid:=auth.uid();
begin
  if u is null or coalesce(auth.jwt()->>'is_anonymous','false') <> 'false' then
    raise exception 'yaji_login_required' using errcode='42501';
  end if;
  return u;
end
$$;

create function yaji_private.natural(n jsonb, hi bigint default 9007199254740991) returns boolean
language sql immutable security invoker set search_path='' as $$
  select case when jsonb_typeof(n)='number' and n::text ~ '^(0|[1-9][0-9]{0,15})$'
    then n::text::bigint <= hi else false end
$$;

create function yaji_private.valid_date(d text) returns boolean
language plpgsql stable security invoker set search_path='' as $$
begin
  if d is null or d !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then return false; end if;
  perform d::date;
  return true;
exception when datetime_field_overflow or invalid_datetime_format then return false;
end
$$;

create function yaji_private.valid_item(k text, key_ text, v jsonb) returns boolean
language plpgsql stable security invoker set search_path='' as $$
declare f text; part jsonb;
begin
  if k is null or key_ is null or char_length(key_) not between 1 and 160 or
     key_ in ('constructor','prototype','__proto__') or key_ ~ '[[:cntrl:]]' then return false; end if;
  if k in ('card','note','star','custom') then
    if trim(key_)='' then return false; end if;
  elsif k='day' then
    if not yaji_private.valid_date(key_) then return false; end if;
  elsif k='session' then
    if key_<>'current' then return false; end if;
  elsif k='setting' then
    if key_ not in ('book','goal','batch','theme','accent','voice','order','autoplay') then return false; end if;
  else return false;
  end if;
  if v is null then return true; end if; -- retained tombstone
  if octet_length(v::text) > (case when k='session' then 262144 else 8192 end) then return false; end if;
  case k
  when 'note' then return jsonb_typeof(v)='string' and length(v#>>'{}')<=400;
  when 'star' then return v='true'::jsonb;
  when 'custom' then
    return jsonb_typeof(v)='object' and jsonb_typeof(v->'w')='string'
      and lower(v->>'w')=key_ and key_ ~ '^[a-z][a-z .''-]{0,79}$'
      and jsonb_typeof(v->'zh')='string' and length(v->>'zh') between 1 and 500
      and v-array['w','zh']::text[]='{}'::jsonb;
  when 'setting' then
    case key_
    when 'book' then return v#>>'{}' in ('cet4','cet6','ky','core','mix','custom');
    when 'goal' then return yaji_private.natural(v,200) and v<>'0'::jsonb;
    when 'batch' then return jsonb_typeof(v)='number' and v::text in ('5','10','20','30');
    when 'theme' then return v#>>'{}' in ('light','dark');
    when 'accent' then return v#>>'{}' in ('us','gb');
    when 'voice' then return v#>>'{}' in ('auto','offline');
    when 'order' then return v#>>'{}' in ('book','example','random','exam');
    when 'autoplay' then return jsonb_typeof(v)='boolean';
    else return false;
    end case;
  when 'day' then
    if jsonb_typeof(v)<>'object' or v-array['new','review','correct','answers','seconds','skips']::text[]<>'{}'::jsonb
    then return false; end if;
    foreach f in array array['new','review','correct','answers','seconds'] loop
      if not yaji_private.natural(v->f) then return false; end if;
    end loop;
    return (not (v?'skips') or yaji_private.natural(v->'skips')) and v->'correct'<=v->'answers';
  when 'card' then
    return jsonb_typeof(v)='object' and yaji_private.valid_date(v->>'first')
      and (not (v?'last') or yaji_private.valid_date(v->>'last'))
      and jsonb_typeof(v->'ease')='number' and (v->>'ease')::numeric between 1.3 and 3
      and yaji_private.natural(v->'interval') and yaji_private.natural(v->'streak')
      and yaji_private.natural(v->'misses') and jsonb_typeof(v->'error')='boolean'
      and jsonb_typeof(v->'skipped')='boolean'
      and case when v->'skipped'='true'::jsonb then v->'due'='null'::jsonb
               else yaji_private.natural(v->'due',8639999999999999) end;
  when 'session' then
    if jsonb_typeof(v)<>'object' or jsonb_typeof(v->'items') is distinct from 'array'
       or jsonb_typeof(v->'results') is distinct from 'array' or not yaji_private.natural(v->'index',499)
    then return false; end if;
    if jsonb_array_length(v->'items') not between 1 and 500
       or (v->>'index')::int >= jsonb_array_length(v->'items')
       or (v->>'index')::int <> jsonb_array_length(v->'results') then return false; end if;
    for part in select value from jsonb_array_elements(v->'items') loop
      if jsonb_typeof(part->'k') is distinct from 'string' or length(part->>'k') not between 1 and 160
         or coalesce(part->>'type','') not in ('card','back','spell','listen','blank','choose','meaning','contrast','definition')
      then return false; end if;
    end loop;
    return v->>'mode' in ('learn','review','recall','reverse','spell','listen','blank','errors','random','stage','stars','contrast','definition','retry')
      and (not (v?'draft') or (jsonb_typeof(v->'draft')='string' and length(v->>'draft')<=80))
      and not exists(select from jsonb_array_elements(v->'results') x where x::text not in ('0','1','2','"skip"'));
  else return false;
  end case;
end
$$;

create function yaji_private.add_day(old_day jsonb,delta jsonb) returns jsonb
language sql immutable security invoker set search_path='' as $$
  select jsonb_object_agg(f,coalesce((old_day->>f)::bigint,0)+coalesce((delta->>f)::bigint,0))
  from unnest(array['new','review','correct','answers','seconds','skips']) f
$$;
-- Call while holding this account's clock row. Never snapshot access tokens or local writer metadata.
create function yaji_private.capture(why text) returns bigint
language plpgsql security invoker set search_path='' as $$
declare u uuid:=yaji_private.require_account(); n bigint;
begin
  select rev into n from yaji_private.clocks where owner_id=u for update;
  if n is null or n=0 then return 0; end if;
  if not exists (select from yaji_private.snapshots where owner_id=u and rev=n) then
    insert into yaji_private.snapshots(owner_id,rev,reason,items)
      select u,n,why,coalesce(jsonb_agg(jsonb_build_object('kind',kind,'key',item_key,'value',payload)
        order by kind,item_key),'[]'::jsonb)
      from yaji_private.entries where owner_id=u and payload is not null;
    delete from yaji_private.snapshots where owner_id=u and rev in
      (select rev from yaji_private.snapshots where owner_id=u order by rev desc offset 3);
  end if;
  return n;
end
$$;

create function public.yaji_push(p_device uuid,p_seq bigint,p_changes jsonb) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
  u uuid:=yaji_private.require_account();
  c yaji_private.clocks%rowtype;
  w yaji_private.writers%rowtype;
  prev yaji_private.entries%rowtype;
  x jsonb; val jsonb; k text; ky text; op text;
  fp bytea; prepared jsonb:='[]'::jsonb;
  original bigint; result_ jsonb;
  today date:=(timezone('UTC',now()))::date;
begin
  if p_device is null or p_seq is null or p_seq not between 1 and 9007199254740991 or
     jsonb_typeof(p_changes) is distinct from 'array' then
    raise exception 'invalid_request' using errcode='22023';
  end if;
  if jsonb_array_length(p_changes) not between 1 and 100 or octet_length(p_changes::text)>524288 then
    raise exception 'invalid_batch_size' using errcode='22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_changes) i
             group by i->>'kind',i->>'key' having count(*)>1) then
    raise exception 'duplicate_key_in_batch' using errcode='22023';
  end if;
  -- All app writes take the same per-user lock so revision order equals commit order for that user.
  insert into yaji_private.clocks(owner_id) values(u) on conflict(owner_id) do nothing;
  select * into strict c from yaji_private.clocks where owner_id=u for update;
  select * into w from yaji_private.writers where owner_id=u and device_id=p_device;
  fp:=sha256(convert_to(p_changes::text,'UTF8'));
  if w.last_seq=p_seq and w.fingerprint=fp then return w.ack; end if;
  if p_seq<>coalesce(w.last_seq,0)+1 then
    return jsonb_build_object('ok',false,'error','sequence','expected',coalesce(w.last_seq,0)+1);
  end if;
  if w.last_seq is null and (select count(*) from yaji_private.writers where owner_id=u)>=128 then
    raise exception 'device_limit' using errcode='54000';
  end if;
  original:=c.rev;
  -- Preflight every item before writing any of them. No partial batch if a revision is stale.
  for x in select value from jsonb_array_elements(p_changes) loop
    if jsonb_typeof(x) is distinct from 'object' or jsonb_typeof(x->'kind') is distinct from 'string'
       or jsonb_typeof(x->'key') is distinct from 'string' or not (x?'value')
       or x-array['kind','key','base','value','op']::text[]<>'{}'::jsonb then
      raise exception 'invalid_item' using errcode='22023';
    end if;
    k:=x->>'kind'; ky:=x->>'key'; val:=nullif(x->'value','null'::jsonb); op:=coalesce(x->>'op','set');
    if yaji_private.valid_item(k,ky,val) is not true then
      raise exception 'invalid_value_for_%',k using errcode='22023';
    end if;
    select * into prev from yaji_private.entries where owner_id=u and kind=k and item_key=ky;
    if op='add' and k='day' and val is not null and not (x?'base') then
      val:=yaji_private.add_day(prev.payload,val);
      if yaji_private.valid_item(k,ky,val) is not true then
        raise exception 'invalid_day_totals' using errcode='22023';
      end if;
    elsif op='set' and yaji_private.natural(x->'base') then
      if (x->>'base')::bigint<>coalesce(prev.rev,0) then
        return jsonb_build_object('ok',false,'error','conflict','kind',k,'key',ky,
          'rev',coalesce(prev.rev,0),'value',prev.payload);
      end if;
    else raise exception 'invalid_operation' using errcode='22023';
    end if;
    c.item_count:=c.item_count+(prev.rev is null)::int;
    c.payload_bytes:=c.payload_bytes+coalesce(octet_length(val::text),0)-coalesce(octet_length(prev.payload::text),0);
    prepared:=prepared||jsonb_build_array(jsonb_build_object('kind',k,'key',ky,'value',val));
  end loop;
  if c.item_count>50000 or c.payload_bytes>8388608 then
    raise exception 'account_storage_limit' using errcode='54000';
  end if;
  if c.touched<today and original>0 then perform yaji_private.capture('daily'); end if;
  insert into yaji_private.entries(owner_id,kind,item_key,payload,rev)
    select u,t.v->>'kind',t.v->>'key',nullif(t.v->'value','null'::jsonb),original+t.ord
    from jsonb_array_elements(prepared) with ordinality t(v,ord)
  on conflict (owner_id,kind,item_key) do update set
    payload=excluded.payload,rev=excluded.rev,changed_at=now();
  c.rev:=original+jsonb_array_length(p_changes);
  update yaji_private.clocks set rev=c.rev,item_count=c.item_count,payload_bytes=c.payload_bytes,touched=today
    where owner_id=u;
  result_:=jsonb_build_object('ok',true,'seq',p_seq,'first',original+1,'last',c.rev);
  insert into yaji_private.writers(owner_id,device_id,last_seq,fingerprint,ack)
    values(u,p_device,p_seq,fp,result_)
    on conflict(owner_id,device_id) do update set
      last_seq=excluded.last_seq,fingerprint=excluded.fingerprint,ack=excluded.ack;
  return result_;
end
$$;

create function public.yaji_pull(p_after bigint default 0,p_limit integer default 100) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare u uuid:=yaji_private.require_account(); top_rev bigint; cursor_ bigint; result_ jsonb;
begin
  if p_after is null or p_after<0 or p_limit is null or p_limit not between 1 and 250 then
    raise exception 'invalid_page' using errcode='22023';
  end if;
  select coalesce((select rev from yaji_private.clocks where owner_id=u),0) into top_rev;
  if p_after>top_rev then return jsonb_build_object('ok',false,'error','cursor_ahead','head',top_rev); end if;
  select coalesce(jsonb_agg(jsonb_build_object('kind',q.kind,'key',q.item_key,'value',q.payload,'rev',q.rev)
                             order by q.rev),'[]'::jsonb),coalesce(max(q.rev),p_after)
    into result_, cursor_
    from (select kind,item_key,payload,rev from yaji_private.entries where owner_id=u and rev>p_after
          order by rev limit p_limit) q;
  return jsonb_build_object('ok',true,'items',result_,'next',cursor_,'head',top_rev,'more',cursor_<top_rev);
end
$$;

create function public.yaji_checkpoint() returns bigint
language sql volatile security invoker set search_path='' as $$
  select yaji_private.capture('manual')
$$;

create function public.yaji_backups() returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare u uuid:=yaji_private.require_account();
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('rev',rev,'at',created_at,'reason',reason,
    'count',jsonb_array_length(items)) order by rev desc),'[]'::jsonb)
    from yaji_private.snapshots where owner_id=u);
end
$$;

-- Restoring is a preview / download operation. Do not replace live records here.
create function public.yaji_read_backup(p_rev bigint) returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare u uuid:=yaji_private.require_account();
begin
  return (select jsonb_build_object('rev',rev,'at',created_at,'items',items)
          from yaji_private.snapshots where owner_id=u and rev=p_rev);
end
$$;

revoke all on all functions in schema yaji_private from public, anon, authenticated;
grant execute on all functions in schema yaji_private to authenticated;
revoke all on function public.yaji_push(uuid,bigint,jsonb),public.yaji_pull(bigint,integer),
  public.yaji_checkpoint(),public.yaji_backups(),public.yaji_read_backup(bigint)
  from public, anon, authenticated;
grant execute on function public.yaji_push(uuid,bigint,jsonb),public.yaji_pull(bigint,integer),
  public.yaji_checkpoint(),public.yaji_backups(),public.yaji_read_backup(bigint)
  to authenticated;
notify pgrst, 'reload schema';
