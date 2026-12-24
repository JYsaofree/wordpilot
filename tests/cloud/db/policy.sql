-- Keep both auth lookups as standalone InitPlans. Same authorization predicate as schema.sql.
do $policy$
declare rel text;
begin
  foreach rel in array array['clocks','entries','writers','snapshots'] loop
    execute format($p$
      alter policy own_rows on yaji_private.%I to authenticated
      using (owner_id=(select auth.uid()) and coalesce((select auth.jwt())->>'is_anonymous','false')='false')
      with check (owner_id=(select auth.uid()) and coalesce((select auth.jwt())->>'is_anonymous','false')='false')
    $p$,rel);
  end loop;
end
$policy$;
