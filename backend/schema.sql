-- DraBornSea v0.1. For a new Supabase project, run once as the database owner.
begin;
create schema dsea_private;
revoke all on schema dsea_private from public, anon, authenticated;
grant usage on schema dsea_private to anon, authenticated;
set local search_path=dsea_private,pg_catalog;

create table admins (uid uuid primary key references auth.users on delete cascade);
create table partners (
 uid uuid primary key references auth.users,
 company text not null check(length(company) between 2 and 80),
 phone text not null check(phone ~ '^[+0-9 ()-]{8,24}$'),
 status text not null default 'pending' check(status in ('pending','active','blocked')),
 rate numeric(4,2) not null default 7.5 check(rate between 5 and 10),
 created timestamptz not null default now()
);
create table tours (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references partners(uid),
 title text not null check(length(title) between 3 and 90),
 kind text not null check(kind in ('boat','atv','jeep','dive','fly','fish','camp','airport','vip','hotel')),
 port text not null check(length(port) between 2 and 80),
 route text not null check(length(route) between 2 and 300),
 info text not null default '' check(length(info)<=2400),
 lang text not null default 'TR' check(length(lang)<=55),
 lat float8 not null check(lat between 35.9 and 37.7),
 lng float8 not null check(lng between 29 and 32.8),
 minutes int not null check(minutes between 10 and 10080),
 perks text[] not null check(perks <@ array['meal','drinks','foam','family','dive','transfer','insurance','swim','guide','gear']::text[]),
 transfer integer not null default 0 check(transfer between 0 and 200000),
 images text[] not null check(cardinality(images) between 1 and 5),
 published bool not null default true,
 promo text not null default '' check(promo in ('','premium','ad','featured')),
 promo_until timestamptz,
 created timestamptz not null default now()
);
create index dsea_tour_owner on tours(owner_id);
create table slots(
 id uuid primary key default gen_random_uuid(),
 tour uuid not null references tours,
 departure timestamptz not null,
 price integer not null check(price between 1 and 2000000),
 capacity integer not null check(capacity between 1 and 1000),
 taken integer not null default 0 check(taken between 0 and capacity),
 opened bool not null default true, unique(tour,departure)
);
create index dsea_upcoming on slots(departure);
create table bookings (
 id uuid primary key default gen_random_uuid(),
 slot uuid not null references slots,
 customer uuid not null references auth.users,
 name text not null check(length(name) between 3 and 80),
 phone text not null check(phone ~ '^[+0-9 ()-]{8,24}$'),
 quantity integer not null check(quantity between 1 and 30),
 total integer not null check(total>0),
 commission numeric(14,2) not null,
 pickup text not null default '' check(length(pickup)<=160),
 insurance boolean not null default false,
 note text not null default '' check(length(note)<=400),
 state text not null default 'pending' check(state in ('pending','confirmed','cancelled','rejected','completed')),
 created timestamptz not null default now()
);
create unique index dsea_one_reservation on bookings(customer,slot) where state not in ('cancelled','rejected');
create index dsea_booking_slot on bookings(slot);
create table reviews(
 booking uuid primary key references bookings, stars int not null check(stars between 1 and 5),
 comment text not null check(length(comment) between 2 and 600), created timestamptz default now()
);
create table saved(uid uuid references auth.users on delete cascade, item text check(length(item) between 1 and 60), primary key(uid,item));
create table positions(tour uuid primary key references tours, lat float8 not null check(lat between 35 and 38), lng float8 not null check(lng between 28 and 34), seen timestamptz not null default now());

do $$ declare n text; begin
 foreach n in array array['admins','partners','tours','slots','bookings','reviews','saved','positions'] loop
  execute format('alter table dsea_private.%I enable row level security',n);
 end loop;
end $$;
revoke all on all tables in schema dsea_private from public,anon,authenticated;

-- Only the catalogue projection is accessible without a user session.
create function catalog() returns jsonb language sql stable security definer set search_path=pg_catalog,dsea_private as $$
 select coalesce(jsonb_agg((to_jsonb(t)-'owner_id'-'promo_until') ||
 jsonb_build_object('company',o.company,'promo',case when t.promo_until>now() then t.promo else '' end,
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
create function public.dsea_catalog() returns jsonb language sql stable security invoker set search_path='' as $$ select dsea_private.catalog() $$;
revoke execute on function dsea_private.catalog(),public.dsea_catalog() from public;
grant execute on function dsea_private.catalog(),public.dsea_catalog() to anon,authenticated;

create function api(op text,p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog,dsea_private as $$
declare
 u uuid:=auth.uid(); is_admin boolean; partner partners; t tours; s slots; b bookings;
 ref uuid:=nullif(p->>'id','')::uuid; n int; val int; pick text; x jsonb;
 answer jsonb:='{}'; changes boolean:=false;
begin
 if u is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'SIGN_IN'; end if;
 is_admin:=exists(select 1 from admins where uid=u);
 select * into partner from partners where uid=u;
 if op='mine' then
 return jsonb_build_object(
 'admin',is_admin,'partner',to_jsonb(partner),
 'saved', coalesce((select jsonb_agg(item) from saved where uid=u),'[]'),
 'owned',coalesce((select jsonb_agg(to_jsonb(z)||jsonb_build_object('slots',
 (select coalesce(jsonb_agg(to_jsonb(y) order by y.departure),'[]') from slots y where y.tour=z.id and y.departure>now()),
 'gps',(select to_jsonb(g) from positions g where g.tour=z.id and g.seen>now()-interval '150 seconds')) order by z.created desc)
 from tours z where z.owner_id=u),'[]'),
 'trips',coalesce((select jsonb_agg((to_jsonb(a)-'customer'-'commission')||jsonb_build_object(
 'title',z.title,'kind',z.kind,'images',z.images,'port',z.port,'lat',z.lat,'lng',z.lng,'minutes',z.minutes,'company',o.company,'contact',o.phone,'tour',z.id,'departure',y.departure,
 'reviewed',exists(select from reviews v where v.booking=a.id)) order by y.departure desc)
 from bookings a join slots y on a.slot=y.id join tours z on y.tour=z.id join partners o on o.uid=z.owner_id where a.customer=u),'[]'),
 'inbox',coalesce((select jsonb_agg((to_jsonb(a)-'customer')||jsonb_build_object('title',z.title,'tour',z.id,'departure',y.departure) order by a.created desc)
 from bookings a join slots y on a.slot=y.id join tours z on z.id=y.tour where z.owner_id=u and partner.status='active'),'[]'),
 'partners',case when is_admin then coalesce((select jsonb_agg(to_jsonb(o) order by o.created desc) from partners o),'[]') else '[]' end,
 'campaigns',case when is_admin then coalesce((select jsonb_agg(jsonb_build_object('id',z.id,'title',z.title,'company',o.company,'promo',z.promo,'until',z.promo_until)) from tours z join partners o on o.uid=z.owner_id),'[]') else '[]' end);
 elsif op='save' then
 if (p->>'on')::boolean then insert into saved values(u,p->>'item') on conflict do nothing;
 else delete from saved where uid=u and item=p->>'item'; end if;
 elsif op='apply' then
 insert into partners(uid,company,phone) values(u,btrim(p->>'company'),btrim(p->>'phone'));
 elsif op='approve' and is_admin then
 update partners set status=p->>'status',rate=(p->>'rate')::numeric where uid=ref;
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
 insert into bookings(slot,customer,name,phone,quantity,total,commission,pickup,insurance,note)
 values(ref,u,btrim(p->>'name'),btrim(p->>'phone'),n,val,round(val*partner.rate/100,2),pick,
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
create function public.dsea_action(op text,p jsonb default '{}') returns jsonb language sql volatile security invoker set search_path='' as $$ select dsea_private.api(op,p) $$;
revoke execute on function dsea_private.api(text,jsonb),public.dsea_action(text,jsonb) from public,anon;
grant execute on function dsea_private.api(text,jsonb),public.dsea_action(text,jsonb) to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('dsea-photos','dsea-photos',true,2500000,array['image/jpeg']);
create function dsea_private.can_upload() returns bool language sql stable security definer set search_path='' as $$
 select exists(select from dsea_private.partners where uid=auth.uid() and status='active')
$$;
revoke all on function dsea_private.can_upload() from public,anon;
grant execute on function dsea_private.can_upload() to authenticated;
create policy dsea_upload on storage.objects for insert to authenticated
with check (bucket_id='dsea-photos' and (select dsea_private.can_upload()) and (storage.foldername(name))[1]=(select auth.uid())::text and array_length(storage.foldername(name),1)=1 and lower(storage.extension(name))='jpg');
notify pgrst,'reload schema';
commit;
