-- Already applied to yaji as 20261224124941. Local test fixture only.
-- A single logical write gets ONE device sequence number and receipt. PostgreSQL
-- never publishes the temporary per-batch sequence numbers outside this transaction.
create function public.yaji_commit_v2(
  p_device uuid, p_seq bigint, p_batches jsonb, p_import boolean, p_refs jsonb
) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare
  u uuid:=yaji_private.require_account();
  start_rev bigint; w yaji_private.writers%rowtype; fp bytea;
  part jsonb; ack_ jsonb; i bigint:=0; n integer:=0; repair_count integer:=0;
  repair jsonb:='[]'::jsonb; ref record; active_keys text[];
begin
  if p_device is null or p_seq is null or p_seq not between 1 and 9007199254740000
     or p_import is null or jsonb_typeof(p_batches) is distinct from 'array'
     or jsonb_typeof(p_refs) is distinct from 'object' then
    raise exception 'invalid_request' using errcode='22023';
  end if;
  if jsonb_array_length(p_batches) not between 1 and 600
     or octet_length(p_batches::text)+octet_length(p_refs::text)>16777216 then
    raise exception 'invalid_import_size' using errcode='22023';
  end if;
  fp:=sha256(convert_to(jsonb_build_object('v2',p_batches,'import',p_import,'refs',p_refs)::text,'UTF8'));
  insert into yaji_private.clocks(owner_id) values(u) on conflict(owner_id) do nothing;
  select rev into strict start_rev from yaji_private.clocks where owner_id=u for update;
  select * into w from yaji_private.writers where owner_id=u and device_id=p_device;
  -- A lost success reply must replay BEFORE evaluating the empty-account check.
  if w.last_seq=p_seq and w.fingerprint=fp then return w.ack; end if;
  if p_seq<>coalesce(w.last_seq,0)+1 then
    return jsonb_build_object('ok',false,'error','sequence','expected',coalesce(w.last_seq,0)+1);
  end if;
  if p_import and start_rev<>0 then
    return jsonb_build_object('ok',false,'error','import_closed');
  end if;
  begin
    for part in select value from jsonb_array_elements(p_batches) loop
      ack_:=public.yaji_push(p_device,p_seq+i,part);
      if (ack_->>'ok')::boolean is not true then
        raise exception using errcode='YJ409',message='rollback all batches';
      end if;
      i:=i+1;
      n:=n+jsonb_array_length(part);
    end loop;
    -- Only non-dictionary words touched by the client are supplied as hints.
    -- Re-read live references under the same lock. Never replace a newer definition.
    if p_refs<>'{}'::jsonb then
      select array_agg(distinct token) into active_keys
        from yaji_private.entries e
        cross join lateral jsonb_array_elements(e.payload->'items') item
        cross join lateral (
          select item->>'k' as token
          union all
          select jsonb_array_elements_text(case when jsonb_typeof(item->'choices')='array'
            then item->'choices' else '[]'::jsonb end)
        ) keys_
       where e.owner_id=u and e.kind='session' and e.item_key='current' and e.payload is not null;
      for ref in
        select hints.key as k,hints.value as definition,coalesce(cur.rev,0) as base
        from jsonb_each(p_refs) hints
        left join yaji_private.entries cur on cur.owner_id=u and cur.kind='custom' and cur.item_key=hints.key
        where cur.payload is null and (
          hints.key=any(coalesce(active_keys,array[]::text[])) or exists(
            select 1 from yaji_private.entries d where d.owner_id=u
              and d.kind in ('note','card','star') and d.item_key=hints.key and d.payload is not null
          )
        ) order by hints.key
      loop
        if ref.definition='null'::jsonb or yaji_private.valid_item('custom',ref.k,ref.definition) is not true then
          raise exception 'invalid_definition' using errcode='22023';
        end if;
        repair:=repair||jsonb_build_array(jsonb_build_object('kind','custom','key',ref.k,
          'value',ref.definition,'base',ref.base));
        repair_count:=repair_count+1;
        if jsonb_array_length(repair)>=50 then
          ack_:=public.yaji_push(p_device,p_seq+i,repair);
          if (ack_->>'ok')::boolean is not true then raise exception 'repair_conflict'; end if;
          repair:='[]'::jsonb;
          i:=i+1;
        end if;
      end loop;
      if repair<>'[]'::jsonb then
        ack_:=public.yaji_push(p_device,p_seq+i,repair);
        if (ack_->>'ok')::boolean is not true then raise exception 'repair_conflict'; end if;
      end if;
    end if;
    ack_:=jsonb_build_object('ok',true,'first',start_rev+1,'last',start_rev+n+repair_count,
      'seq',p_seq,'applied',n,'kept',repair_count);
    update yaji_private.writers set last_seq=p_seq,fingerprint=fp,ack=ack_
       where owner_id=u and device_id=p_device;
    if not found then raise exception 'missing_device_receipt'; end if;
    return ack_;
  exception when sqlstate 'YJ409' then
    -- Local variables retain the reason. All earlier writes in the block have rolled back.
    return ack_;
  end;
end $$;
revoke all on function public.yaji_commit_v2(uuid,bigint,jsonb,boolean,jsonb) from public,anon,authenticated;
grant execute on function public.yaji_commit_v2(uuid,bigint,jsonb,boolean,jsonb) to authenticated;
