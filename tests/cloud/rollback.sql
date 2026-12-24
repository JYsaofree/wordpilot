-- Run as project DB owner. A deliberate exception rolls back every test write, including both fixtures.
-- Requires the test operator to be allowed to switch roles and insert transaction-local Auth fixtures.
do $check$
declare
  a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); d uuid:=gen_random_uuid(); e uuid:=gen_random_uuid();
  changes jsonb; ack jsonb; r jsonb; v bigint; i int; rows_ int; checks int:=0;
begin
 begin
  insert into auth.users(id) values (a),(b);
  perform set_config('request.jwt.claims', jsonb_build_object('sub',a,'role','authenticated','is_anonymous',false)::text,true);
  perform set_config('request.jwt.claim.sub',a::text,true);
  set local role authenticated;
  if auth.uid() is distinct from a then raise exception 'wrong test subject'; end if;
  if public.yaji_pull()->'items' is distinct from '[]'::jsonb then raise exception 'nonempty start'; end if;
  checks:=checks+1;
  changes:='[
    {"kind":"setting","key":"goal","base":0,"value":20},
    {"kind":"card","key":"achieve","base":0,"value":{"first":"2026-12-22","ease":2.5,"interval":1,"streak":1,"misses":0,"skipped":false,"error":false,"due":1810000000000}},
    {"kind":"note","key":"achieve","base":0,"value":"达到"},
    {"kind":"star","key":"achieve","base":0,"value":true},
    {"kind":"custom","key":"green tea","base":0,"value":{"w":"Green Tea","zh":"绿茶"}},
    {"kind":"session","key":"current","base":0,"value":{"book":"cet4","mode":"spell","items":[{"k":"achieve","type":"spell"}],"draft":"ac","results":[],"index":0}},
    {"kind":"day","key":"2026-12-22","op":"add","value":{"new":1,"review":0,"seconds":5,"answers":1,"correct":1}}
  ]'::jsonb;
  ack:=public.yaji_push(d,1,changes);
  if ack is distinct from '{"ok":true,"seq":1,"first":1,"last":7}'::jsonb then raise exception 'bad ack %',ack; end if;
  checks:=checks+1;
  if public.yaji_push(d,1,changes) is distinct from ack or public.yaji_pull()->>'head'<>'7' then raise exception 'retry'; end if;
  checks:=checks+1;
  if public.yaji_push(d,1,jsonb_build_array(changes->0))->>'error' is distinct from 'sequence' then raise exception 'sequence reuse'; end if;
  checks:=checks+1;
  r:=public.yaji_pull(0,2);
  if not (r@>'{"next":2,"more":true}'::jsonb) or jsonb_array_length(r->'items')<>2 then raise exception 'pagination'; end if;
  if jsonb_array_length(public.yaji_pull(2,100)->'items')<>5 then raise exception 'page 2'; end if;
  checks:=checks+1;
  v:=public.yaji_checkpoint();
  if v<>7 or jsonb_array_length(public.yaji_backups())<>1 then raise exception 'backup creation'; end if;
  checks:=checks+1;
  r:=public.yaji_push(e,1,'[
    {"kind":"day","key":"2026-12-22","op":"add","value":{"new":0,"review":1,"answers":1,"correct":0,"seconds":8}},
    {"kind":"note","key":"achieve","base":3,"value":"设备二"}
  ]');
  if not (r@>'{"ok":true,"last":9}'::jsonb) or not ((public.yaji_pull(7,1)#>'{items,0,value}')@>'{"answers":2,"correct":1,"seconds":13}'::jsonb) then raise exception 'device 2'; end if;
  checks:=checks+1;
  r:=public.yaji_push(d,2,'[
    {"kind":"setting","key":"goal","base":1,"value":50},
    {"kind":"note","key":"achieve","base":3,"value":"版本过旧"}
  ]');
  if not (r@>'{"error":"conflict","rev":9,"value":"设备二"}'::jsonb) or public.yaji_pull()->>'head'<>'9'
    or public.yaji_pull()#>>'{items,0,value}'<>'20' then raise exception 'stale batch'; end if;
  checks:=checks+1;
  r:=public.yaji_push(d,2,'[{"kind":"note","key":"achieve","base":9,"value":null}]');
  if not (public.yaji_pull(9,10)@>'{"items":[{"key":"achieve","value":null,"rev":10}]}'::jsonb) then raise exception 'delete'; end if;
  checks:=checks+1;
  if public.yaji_push(e,2,'[{"kind":"note","key":"achieve","base":9,"value":"过期副本"}]')->>'error' is distinct from 'conflict' then raise exception 'resurrection'; end if;
  checks:=checks+1;
  if not ((public.yaji_read_backup(7)->'items') @> '[{"kind":"note","key":"achieve","value":"达到"}]'::jsonb) then raise exception 'immutable backup'; end if;
  checks:=checks+1;
  begin
    perform public.yaji_push(d,3,'[{"kind":"setting","key":"goal","base":1,"value":0}]');
    raise exception 'invalid goal accepted';
  exception when invalid_parameter_value then checks:=checks+1; end;
  begin
    perform public.yaji_push(d,3,'[{"kind":"day","key":"2026-02-30","op":"add","value":{"new":0,"review":1,"seconds":8,"answers":1,"correct":2}}]');
    raise exception 'bad totals accepted';
  exception when invalid_parameter_value then checks:=checks+1; end;
  begin
    perform public.yaji_push(d,3,'[{"kind":"note","key":"achieve","value":"x"}]');
    raise exception 'missing version accepted';
  exception when invalid_parameter_value then checks:=checks+1; end;
  begin
    perform public.yaji_push(d,3,jsonb_build_array(changes->0,changes->0));
    raise exception 'duplicate target accepted';
  exception when invalid_parameter_value then checks:=checks+1; end;
  if public.yaji_pull(12,100)->>'error' is distinct from 'cursor_ahead' then raise exception 'bad cursor'; end if;
  checks:=checks+1;
  -- Simulate a new UTC day clock, without changing the server's time.
  reset role;
  update yaji_private.clocks set touched=timezone('UTC',now())::date-1 where owner_id=a;
  set local role authenticated;
  r:=public.yaji_push(d,3,'[{"kind":"setting","key":"theme","base":0,"value":"dark"}]');
  if not (public.yaji_backups() @> '[{"rev":10,"reason":"daily"}]'::jsonb) then raise exception 'daily backup'; end if;
  checks:=checks+1;
  for i in 4..7 loop
    perform public.yaji_checkpoint();
    r:=public.yaji_push(d,i,jsonb_build_array(jsonb_build_object('kind','setting','key','theme','base',i+7,'value',case when i%2=0 then 'light' else 'dark' end)));
    if r->>'ok'<>'true' then raise exception 'bad roll %',r; end if;
  end loop;
  if jsonb_array_length(public.yaji_backups())<>3 or public.yaji_read_backup(7) is not null then raise exception 'retention'; end if;
  checks:=checks+1;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated','is_anonymous',false)::text,true);
  perform set_config('request.jwt.claim.sub',b::text,true);
  if public.yaji_pull()->'items'<>'[]'::jsonb or public.yaji_backups()<>'[]'::jsonb or public.yaji_read_backup(14) is not null
     or exists(select from yaji_private.entries where owner_id=a) then raise exception 'cross user read'; end if;
  checks:=checks+1;
  update yaji_private.entries set payload='false' where owner_id=a;
  get diagnostics rows_=row_count;
  if rows_<>0 then raise exception 'cross user update'; end if;
  checks:=checks+1;
  begin
    insert into yaji_private.entries(owner_id,kind,item_key,payload,rev) values (a,'note','other','"x"',30);
    raise exception 'cross user insert';
  exception when insufficient_privilege then checks:=checks+1; end;
  if public.yaji_push(d,1,changes) is distinct from ack then raise exception 'account namespace'; end if;
  checks:=checks+1;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated','is_anonymous',true)::text,true);
  begin
    perform public.yaji_pull();
    raise exception 'anonymous auth allowed';
  exception when insufficient_privilege then checks:=checks+1; end;
  reset role;
  set local role anon;
  begin
    perform public.yaji_pull();
    raise exception 'unauthenticated read';
  exception when insufficient_privilege then checks:=checks+1; end;
  begin
    perform public.yaji_push(d,1,changes);
    raise exception 'unauthenticated write';
  exception when insufficient_privilege then checks:=checks+1; end;
  reset role;
  if checks<>25 then raise exception 'incomplete checks %',checks; end if;
  raise exception using errcode='Z9000',message='rollback test fixtures';
 exception when sqlstate 'Z9000' then null;
 end;
 if exists(select from auth.users where id in (a,b)) or exists(select from yaji_private.clocks where owner_id in (a,b)) then
   raise exception 'fixture leak'; end if;
 perform set_config('yaji.test_result',jsonb_build_object('passed',checks,'fixtures_removed',true)::text,true);
end
$check$;
select current_setting('yaji.test_result') as verification;
