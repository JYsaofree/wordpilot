-- Never use personal records. Roll back the synthetic accounts and all their data.
do $test$
declare
  a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid();
  d uuid:=gen_random_uuid(); other uuid:=gen_random_uuid();
  init_ jsonb:='[[{"kind":"note","key":"learn","base":0,"value":"a"}],[{"kind":"note","key":"achieve","base":0,"value":"b"}]]';
  refs_ jsonb:='{"blue meadow":{"w":"blue meadow","zh":"草地"}}';
  ack jsonb; r jsonb; n int:=0; v bigint;
begin
  begin
    if has_function_privilege('anon','public.yaji_commit_v2(uuid,bigint,jsonb,boolean,jsonb)','execute')
      or not has_function_privilege('authenticated','public.yaji_commit_v2(uuid,bigint,jsonb,boolean,jsonb)','execute')
      or (select prosecdef from pg_proc where oid='public.yaji_commit_v2(uuid,bigint,jsonb,boolean,jsonb)'::regprocedure)
      then raise exception 'permissions'; end if;
    n:=n+1;
    insert into auth.users(id) values(a),(b);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated','is_anonymous',false)::text,true);
    perform set_config('request.jwt.claim.sub',a::text,true);
    set local role authenticated;
    begin
      perform public.yaji_commit_v2(d,1,'[[{"kind":"note","key":"learn","base":0,"value":"unconfirmed"}],[{"kind":"setting","key":"goal","value":0,"base":0}]]',true,'{}');
      raise exception 'invalid last batch accepted';
    exception when invalid_parameter_value then null;
    end;
    if (public.yaji_pull()->>'head')::bigint<>0 then raise exception 'partial on error'; end if;
    n:=n+1;
    r:=public.yaji_commit_v2(d,1,'[[{"kind":"note","key":"learn","base":0,"value":"test"}],[{"kind":"note","key":"achieve","base":1,"value":"no"}]]',true,'{}');
    if (r->>'error') is distinct from 'conflict' or (public.yaji_pull()->>'head')::bigint<>0 or exists(select 1 from yaji_private.writers where owner_id=a) then raise exception 'partial on conflict'; end if;
    n:=n+1;
    ack:=public.yaji_commit_v2(d,1,init_,true,'{}');
    if not ack@>'{"ok":true,"seq":1,"applied":2,"last":2}' or jsonb_array_length(public.yaji_pull()->'items')<>2 then raise exception 'commit'; end if;
    n:=n+1;
    if public.yaji_commit_v2(d,1,init_,true,'{}') is distinct from ack or (public.yaji_pull()->>'head')::int<>2 then raise exception 'lost receipt'; end if;
    n:=n+1;
    r:=public.yaji_commit_v2(other,1,'[[{"kind":"note","key":"different","base":0,"value":"other"}]]',true,'{}');
    if (r->>'error') is distinct from 'import_closed' or (public.yaji_pull()->>'head')::int<>2 then raise exception 'empty race'; end if;
    n:=n+1;
    r:=public.yaji_push(d,2,'[{"kind":"setting","key":"goal","base":0,"value":30}]');
    if not r@>'{"ok":true,"last":3}' then raise exception 'v1 sequence after v2'; end if;
    n:=n+1;
    r:=public.yaji_commit_v2(other,1,'[[{"kind":"note","key":"blue meadow","base":0,"value":"offline"}]]',false,refs_);
    if not r@>'{"ok":true,"kept":1,"last":5}' or not exists(select from yaji_private.entries where kind='custom' and payload=refs_->'blue meadow') then raise exception 'missing referenced word'; end if;
    n:=n+1;
    r:=public.yaji_commit_v2(d,3,'[[{"kind":"custom","key":"blue meadow","base":5,"value":null}]]',false,refs_);
    if not r@>'{"ok":true,"kept":1,"last":7}' then raise exception 'deletion orphaned note'; end if;
    n:=n+1;
    r:=public.yaji_commit_v2(d,4,'[[{"kind":"custom","key":"blue meadow","base":7,"value":null},{"kind":"note","key":"blue meadow","base":4,"value":null}]]',false,refs_);
    if not r@>'{"ok":true,"kept":0,"last":9}' or exists(select from yaji_private.entries where item_key='blue meadow' and payload is not null) then raise exception 'legitimate deletion failed'; end if;
    n:=n+1;
    r:=public.yaji_commit_v2(d,5,'[[{"kind":"session","key":"current","base":0,"value":{"book":"cet4","mode":"recall","items":[{"k":"achieve","type":"choose","choices":["achieve","blue meadow"]}],"index":0,"results":[]}}]]',false,refs_);
    if not r@>'{"ok":true,"kept":1,"last":11}' then raise exception 'choice orphaned'; end if;
    n:=n+1;
    perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated','is_anonymous',false)::text,true);
    perform set_config('request.jwt.claim.sub',b::text,true);
    if (public.yaji_pull()->>'head')::int<>0 or exists(select from yaji_private.entries where owner_id=a) then raise exception 'cross account'; end if;
    r:=public.yaji_commit_v2(d,1,init_,true,'{}');
    if not r@>'{"ok":true,"seq":1,"applied":2}' then raise exception 'other identity'; end if;
    n:=n+1;
    perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated','is_anonymous',true)::text,true);
    begin
      perform public.yaji_commit_v2(d,2,init_,false,'{}');
      raise exception 'guest account allowed';
    exception when insufficient_privilege then null;
    end;
    n:=n+1;
    reset role;
    if n<>13 then raise exception 'incomplete'; end if;
    raise exception using errcode='YJ901',message='rollback all fixtures';
  exception when sqlstate 'YJ901' then null;
  end;
  if exists(select from auth.users where id in (a,b)) or exists(select from yaji_private.clocks where owner_id in (a,b))
      or exists(select from yaji_private.entries where owner_id in (a,b)) or exists(select from yaji_private.writers where owner_id in (a,b))
      or exists(select from yaji_private.snapshots where owner_id in (a,b)) then raise exception 'fixture leak'; end if;
  perform set_config('yaji.test_v2',jsonb_build_object('passed',n,'fixtures_removed',true)::text,true);
end
$test$;
select current_setting('yaji.test_v2') as verification;
