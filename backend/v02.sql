-- Upgrade after schema.sql. Retain all users, inventory and previous fee amounts.
begin;
set local search_path=dsea_private,pg_catalog;
alter table partners
 add column public_id uuid not null default gen_random_uuid() unique,
 add column region text not null default '' check(length(region)<=80),
 add column about text not null default '' check(length(about)<=600),
 add column fee_mode text not null default 'percent' check(fee_mode in ('percent','person')),
 add column flat_fee numeric(10,2) not null default 0 check(flat_fee between 0 and 2000000),
 drop constraint partners_rate_check,
 alter column rate type numeric(5,2),
 add constraint partners_rate_check check(rate between 0 and 100);
alter table bookings add column customers integer;
update bookings set customers=quantity;
alter table bookings alter column customers set not null, add constraint dsea_customers check(customers between quantity and 1000);
create table support (
 id bigint generated always as identity primary key,
 owner uuid not null references auth.users on delete cascade,
 sender uuid not null references auth.users on delete cascade,
 from_admin boolean not null, body text not null check(length(body) between 1 and 2000),
 created timestamptz not null default clock_timestamp(),read_at timestamptz,
 check ((owner<>sender)=from_admin)
);
alter table support enable row level security;
revoke all on support from public,anon,authenticated;
revoke all on sequence support_id_seq from public,anon,authenticated;
create index dsea_messages on support(owner,id desc);
create index dsea_throttle on support(sender,created);
create index dsea_unread on support(owner,from_admin) where read_at is null;
create or replace function catalog() returns jsonb language sql stable security definer set search_path=pg_catalog,dsea_private as $$
 select coalesce(jsonb_agg((to_jsonb(t)-'owner_id'-'promo_until') ||
 jsonb_build_object('company',o.company,'operator_id',o.public_id,'region',o.region,'about',o.about,'promo',case when t.promo_until>now() then t.promo else '' end,
 'slots',s.items,'reviews',r.items,'gps',case when g.seen>now()-interval '150 seconds' then to_jsonb(g)-'tour' end)
 order by t.created desc),'[]'::jsonb)
 from tours t join partners o on o.uid=t.owner_id
 left join positions g on g.tour=t.id
 join lateral (select jsonb_agg(jsonb_build_object('id',x.id,'departure',x.departure,'price',x.price,'left',x.capacity-x.taken) order by x.departure) items
 from slots x where x.tour=t.id and x.opened and x.departure>now()) s on s.items is not null
 left join lateral (select coalesce(jsonb_agg(to_jsonb(v)-'booking' order by v.created desc),'[]') items
 from reviews v join bookings b on b.id=v.booking join slots a on a.id=b.slot where a.tour=t.id) r on true
 where t.published and o.status='active';
$$;

create or replace function api(op text,p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog,dsea_private as $$
declare
 u uuid:=auth.uid(); thread_id uuid; people int; msg text; is_admin boolean; partner partners; t tours; s slots; b bookings;
 ref uuid:=nullif(p->>'id','')::uuid; n int; val int; pick text; x jsonb;
 answer jsonb:='{}'; changes boolean:=false;
begin
 if u is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'SIGN_IN'; end if;
 is_admin:=exists(select 1 from admins where uid=u);
 select * into partner from partners where uid=u;
 if op='mine' then
 return jsonb_build_object(
 'admin',is_admin,'partner',case when partner.uid is not null then to_jsonb(partner) end,
 'unread',(select count(*) from support m where m.read_at is null and ((is_admin and not m.from_admin) or (m.owner=u and m.from_admin))),
 'sales',coalesce((select jsonb_agg(to_jsonb(sale)) from (
   select o.public_id as operator_id,(y.departure at time zone 'Europe/Istanbul')::date as day,
     count(*) as orders,sum(a.customers) as customers,sum(a.total) as gross,sum(a.commission) as fees
   from bookings a join slots y on y.id=a.slot join tours z on z.id=y.tour join partners o on o.uid=z.owner_id
   where a.state='completed' and (is_admin or (o.uid=u and o.status='active'))
   group by 1,2
 ) sale),'[]'::jsonb),
 'saved', coalesce((select jsonb_agg(item) from saved where uid=u),'[]'),
 'owned',coalesce((select jsonb_agg(to_jsonb(z)||jsonb_build_object('slots',
 (select coalesce(jsonb_agg(to_jsonb(y) order by y.departure),'[]') from slots y where y.tour=z.id and y.departure>now()),
 'gps',(select to_jsonb(g) from positions g where g.tour=z.id and g.seen>now()-interval '150 seconds')) order by z.created desc)
 from tours z where z.owner_id=u),'[]'),
 'trips',coalesce((select jsonb_agg((to_jsonb(a)-'customer'-'commission')||jsonb_build_object(
 'title',z.title,'kind',z.kind,'images',z.images,'port',z.port,'lat',z.lat,'lng',z.lng,'minutes',z.minutes,'company',o.company,'operator_id',o.public_id,'contact',o.phone,'tour',z.id,'departure',y.departure,
 'reviewed',exists(select from reviews v where v.booking=a.id)) order by y.departure desc)
 from bookings a join slots y on a.slot=y.id join tours z on y.tour=z.id join partners o on o.uid=z.owner_id where a.customer=u),'[]'),
 'inbox',coalesce((select jsonb_agg((to_jsonb(a)-'customer')||jsonb_build_object('title',z.title,'tour',z.id,'departure',y.departure) order by a.created desc)
 from bookings a join slots y on a.slot=y.id join tours z on z.id=y.tour where z.owner_id=u and partner.status='active'),'[]'),
 'partners',case when is_admin then coalesce((select jsonb_agg(to_jsonb(o) order by o.created desc) from partners o),'[]') else '[]' end,
 'campaigns',case when is_admin then coalesce((select jsonb_agg(jsonb_build_object('id',z.id,'title',z.title,'company',o.company,'operator_id',o.public_id,'promo',z.promo,'until',z.promo_until)) from tours z join partners o on o.uid=z.owner_id),'[]') else '[]' end);

 elsif op='threads' and is_admin then
 return coalesce((select jsonb_agg(to_jsonb(v) order by v.latest desc) from (
  select distinct on (m.owner) m.owner,m.body,m.from_admin,m.created as latest,o.company,
    coalesce(nullif(split_part(a.email,'@',1),''),'#'||left(m.owner::text,8)) as username,
    count(*) filter(where not m.from_admin and m.read_at is null) over (partition by m.owner) as unread
  from support m left join partners o on o.uid=m.owner left join auth.users a on a.id=m.owner
  order by m.owner,m.id desc
 ) v),'[]'::jsonb);
 elsif op in ('chat','send','read') then
 thread_id:=coalesce(ref,u);
 if (not is_admin and thread_id<>u) or (is_admin and
   (thread_id=u or not exists(select from support m where m.owner=thread_id and not m.from_admin)))
 then raise exception 'FORBIDDEN'; end if;
 if op='send' then
   msg:=btrim(p->>'body',E' \t\n\r');
   if msg is null or char_length(msg) not between 1 and 2000 then raise exception 'MESSAGE'; end if;
   perform pg_advisory_xact_lock(hashtextextended(u::text,30));
   if (select count(*) from support m where m.sender=u and m.created>now()-interval '1 minute')>=40 then raise exception 'LIMIT'; end if;
   insert into support(owner,sender,from_admin,body) values(thread_id,u,is_admin,msg);
 elsif op='read' then
   update support m set read_at=now() where m.owner=thread_id and m.from_admin<>is_admin
   and m.id<=(p->>'through')::bigint and m.read_at is null;
   return '{}'::jsonb;
 end if;
 return coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from (
   select m.id,m.body,m.from_admin,m.created,m.read_at from support m where m.owner=thread_id
   and (p->>'before' is null or m.id<(p->>'before')::bigint) order by m.id desc limit 60
 ) v),'[]'::jsonb);
 elsif op='save' then
 if (p->>'on')::boolean then insert into saved values(u,p->>'item') on conflict do nothing;
 else delete from saved where uid=u and item=p->>'item'; end if;
 elsif op='apply' then
 insert into partners(uid,company,phone,region,about)
 values(u,btrim(p->>'company'),btrim(p->>'phone'),btrim(coalesce(p->>'region','')),btrim(coalesce(p->>'about','')));
 elsif op='approve' and is_admin then
 update partners set status=p->>'status',rate=coalesce((p->>'rate')::numeric,rate),
 fee_mode=coalesce(p->>'fee_mode',fee_mode),flat_fee=coalesce((p->>'flat_fee')::numeric,flat_fee)
 where uid=ref;
 if not found then raise exception 'INVALID'; end if;
 changes:=true;
 elsif op='promote' and is_admin then
 update tours set promo=p->>'promo',promo_until=now()+make_interval(days=>least(365,greatest(1,(p->>'days')::int))) where id=ref;
 changes:=true;
 elsif op='create' and partner.status='active' then
 if not exists(select from jsonb_array_elements_text(p->'images')) or exists(
 select from jsonb_array_elements_text(p->'images') as f(path)
 where path is null or path !~ ('^'||u::text||'/[a-zA-Z0-9-]{8,80}\.jpg$') or not exists(select from storage.objects where bucket_id='dsea-photos' and name=path))
 then raise exception 'PHOTOS'; end if;
 insert into tours(owner_id,title,kind,port,route,info,lang,lat,lng,minutes,perks,transfer,images)
 values(u,btrim(p->>'title'),p->>'kind',btrim(p->>'port'),btrim(p->>'route'),p->>'info',p->>'lang',
 (p->>'lat')::float8,(p->>'lng')::float8,(p->>'minutes')::int,array(select jsonb_array_elements_text(p->'perks')),
 coalesce((p->>'transfer')::int,0),array(select jsonb_array_elements_text(p->'images'))) returning * into t;
 ref:=t.id;
 elsif op='publish' and partner.status='active' then
 update tours set published=(p->>'on')::boolean where id=ref and owner_id=u;
 if not found then raise exception 'FORBIDDEN'; end if;
 if not (p->>'on')::boolean then delete from positions where tour=ref; end if;
 changes:=true;
 elsif op='edit_slot' and partner.status='active' then
 update slots a set price=(p->>'price')::int,capacity=(p->>'capacity')::int,opened=(p->>'opened')::bool
 from tours z where a.id=ref and z.id=a.tour and z.owner_id=u and a.departure>now() and a.taken<=(p->>'capacity')::int;
 if not found then raise exception 'CAPACITY'; end if;
 changes:=true;
 elsif op='position' and partner.status='active' then
 if not exists(select from tours where id=ref and owner_id=u and kind in ('boat','dive','fish')) then raise exception 'FORBIDDEN'; end if;
 if (p->>'on')::boolean then
 insert into positions values(ref,(p->>'lat')::float8,(p->>'lng')::float8,now())
 on conflict(tour) do update set lat=excluded.lat,lng=excluded.lng,seen=now();
 else delete from positions where tour=ref; end if;
 changes:=true;
 elsif op='book' then
 -- Serialise requests for the same slot, even from different devices.
 perform pg_advisory_xact_lock(hashtextextended(u::text,29));
 select * into s from slots where id=ref for update;
 if not found or not s.opened or s.departure<=now() then raise exception 'CLOSED'; end if;
 select * into t from tours where id=s.tour for share;
 select * into partner from partners where uid=t.owner_id for share;
 if not t.published or partner.status<>'active' or t.owner_id=u then raise exception 'UNAVAILABLE'; end if;
 if exists(select from bookings where slot=ref and customer=u and state not in ('cancelled','rejected')) then raise exception 'DUPLICATE'; end if;
 if (select count(*) from bookings where customer=u and state='pending')>=8 then raise exception 'LIMIT'; end if;
 n:=(p->>'quantity')::int;
 if n not between 1 and 30 or n>s.capacity-s.taken then raise exception 'FULL'; end if;
 pick:=btrim(coalesce(p->>'pickup',''));
 if pick<>'' and not ('transfer'=any(t.perks)) then raise exception 'TRANSFER'; end if;
 val:=n*(s.price+case when pick<>'' then t.transfer else 0 end);
 if val is distinct from (p->>'total')::int then raise exception 'PRICE'; end if;
 update slots set taken=taken+n where id=ref;
 people:=case when t.kind in ('vip','hotel') then coalesce((p->>'customers')::int,n) else n end;
 if people not between n and 1000 then raise exception 'INVALID'; end if;
 -- Keep the agreed fee on the booking. Changes never reprice previous requests.
 insert into bookings(slot,customer,name,phone,quantity,customers,total,commission,pickup,insurance,note)
 values(ref,u,btrim(p->>'name'),btrim(p->>'phone'),n,people,val,
 case when partner.fee_mode='person' then least(val,people*partner.flat_fee) else round(val*partner.rate/100,2) end,pick,
 coalesce((p->>'insurance')::boolean,false) and 'insurance'=any(t.perks),coalesce(p->>'note','')) returning * into b;
 answer:=jsonb_build_object('id',b.id);
 changes:=true;
 elsif op='transition' then
 select * into b from bookings where id=ref for update;
 if not found then raise exception 'INVALID'; end if;
 select * into s from slots where id=b.slot for update;
 select * into t from tours where id=s.tour;
 if b.customer=u and p->>'state'='cancelled' and b.state in ('pending','confirmed') and s.departure>now() then null;
 elsif t.owner_id=u and partner.status='active' and (
 (b.state='pending' and p->>'state'='confirmed' and s.departure>now()) or
 (b.state in ('pending','confirmed') and p->>'state'='rejected') or
 (b.state='confirmed' and p->>'state'='completed' and s.departure+make_interval(mins=>t.minutes)<=now())) then null;
 else raise exception 'INVALID'; end if;
 update bookings set state=p->>'state' where id=ref;
 if p->>'state' in ('cancelled','rejected') then update slots set taken=taken-b.quantity where id=b.slot; end if;
 changes:=true;
 elsif op='review' then
 if not exists(select from bookings where id=ref and customer=u and state='completed') then raise exception 'INVALID'; end if;
 insert into reviews(booking,stars,comment) values(ref,(p->>'stars')::int,btrim(p->>'comment'));
 changes:=true;
 elsif op<>'add_slots' then raise exception 'FORBIDDEN';
 end if;
 if op in ('create','add_slots') then
 if partner.status is distinct from 'active' or not exists(select from tours where id=ref and owner_id=u) then raise exception 'FORBIDDEN'; end if;
 if coalesce(jsonb_array_length(p->'slots'),0) not between 1 and 120 then raise exception 'SCHEDULE'; end if;
 for x in select value from jsonb_array_elements(p->'slots') loop
 if (x->>'departure')::timestamptz<=now() or (x->>'departure')::timestamptz>now()+interval '2 years' then raise exception 'SCHEDULE'; end if;
 insert into slots(tour,departure,price,capacity) values(ref,(x->>'departure')::timestamptz,(x->>'price')::int,(x->>'capacity')::int);
 end loop;
 answer:=jsonb_build_object('id',ref);
 changes:=true;
 end if;
 if changes then perform realtime.send('{"refresh":true}'::jsonb,'refresh','dsea:catalog',false); end if;
 return answer;
end $$;

revoke execute on function dsea_private.api(text,jsonb) from public,anon;
grant execute on function dsea_private.api(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
