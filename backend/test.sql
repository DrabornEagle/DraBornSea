-- Run in an isolated test schema using scripts/test-db.mjs
do $$
declare 
 host uuid:=gen_random_uuid(); guest uuid:=gen_random_uuid(); rival uuid:=gen_random_uuid();
 t uuid; slot_id uuid; sale uuid; req jsonb; alt jsonb; chk jsonb;
begin
 insert into dsea_private.partners(uid,company,phone,status) values(host,'Fictional','0000000000','active');
 insert into dsea_private.tours(owner_id,title,kind,port,route,lat,lng,minutes,perks,images)
 values(host,'Test tour','boat','Kaş','Kaş / Kalkan',36.2,29.64,120,array['transfer'],array['a.jpg']) returning id into t;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 perform public.dsea_action('add_slots',jsonb_build_object('id',t,'slots',jsonb_build_array(jsonb_build_object('departure',now()+interval '2 days','price',1000,'capacity',1))));
 select id into slot_id from dsea_private.slots where tour=t;
 if not exists(select from jsonb_array_elements(public.dsea_catalog()) j where j->>'id'=t::text and j->'slots'->0->>'left'='1') then raise exception 'catalog'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 req:=jsonb_build_object('id',slot_id,'name','Test User','phone','0000000000','quantity',1,'total',1000);
 begin
 perform public.dsea_action('book',req||'{"total":1}');
 raise exception 'price breach';
 exception when raise_exception then if sqlerrm<>'PRICE' then raise; end if; end;
 sale:=(public.dsea_action('book',req)->>'id')::uuid;
 if (select commission from dsea_private.bookings where id=sale)<>75 then raise exception 'commission'; end if;
 begin
 perform public.dsea_action('book',req);
 raise exception 'duplicate breach';
 exception when raise_exception then if sqlerrm<>'DUPLICATE' then raise; end if; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',rival,'role','authenticated')::text,true);
 chk:=public.dsea_action('mine');
 if chk->'trips'<>'[]'::jsonb or chk->'inbox'<>'[]'::jsonb or public.dsea_catalog()::text like '%Test User%' then raise exception 'privacy'; end if;
 begin
 perform public.dsea_action('book',req);
 raise exception 'oversold';
 exception when raise_exception then if sqlerrm<>'FULL' then raise; end if; end;
 alt:=jsonb_build_object('id',sale,'state','cancelled');
 begin
 perform public.dsea_action('transition',alt);
 raise exception 'cross user cancellation';
 exception when raise_exception then if sqlerrm<>'INVALID' then raise; end if; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 perform public.dsea_action('transition',alt);
 if (select taken from dsea_private.slots where id=slot_id)<>0 then raise exception 'cancel'; end if;
 sale:=(public.dsea_action('book',req)->>'id')::uuid;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 perform public.dsea_action('transition',jsonb_build_object('id',sale,'state','confirmed'));
 update dsea_private.slots set departure=now()-interval '1 day' where id=slot_id;
 perform public.dsea_action('transition',jsonb_build_object('id',sale,'state','completed'));
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 perform public.dsea_action('review',jsonb_build_object('id',sale,'stars',5,'comment','Tested'));
 if not (public.dsea_action('mine')->'trips' @> '[{"state":"completed","reviewed":true}]') then raise exception 'review'; end if;
end $$;
select 'passed' as booking_tests;

do $$
declare
 host uuid:=gen_random_uuid(); guest uuid:=gen_random_uuid(); other_id uuid:=gen_random_uuid(); admin_id uuid:=gen_random_uuid();
 t uuid; slot_id uuid; sale uuid; chk jsonb;
begin
 insert into dsea_private.admins(uid) values(admin_id);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 if public.dsea_action('mine')->'partner' is distinct from 'null'::jsonb then raise exception 'missing application';end if;
 perform public.dsea_action('apply','{"company":"Marina Test","phone":"0000000000","about":"Test profile","region":"Kemer"}');
 begin
  perform public.dsea_action('approve',jsonb_build_object('id',host,'status','active'));
  raise exception 'self approval';
 exception when raise_exception then if sqlerrm<>'FORBIDDEN' then raise;end if;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
 perform public.dsea_action('approve',jsonb_build_object('id',host,'status','active','fee_mode','person','flat_fee',62.50));
 insert into dsea_private.tours(owner_id,title,kind,port,route,lat,lng,minutes,perks,images)
 values(host,'Test VIP','vip','Kaş','Kaş / Kalkan',36.2,29.64,120,array['transfer'],array['a.jpg']) returning id into t;
 insert into dsea_private.slots(tour,departure,price,capacity) values(t,now()+interval '2 days',500,3) returning id into slot_id;
 if not exists(select from jsonb_array_elements(public.dsea_catalog()) j where j->>'id'=t::text and j->>'operator_id' is not null and not j ? 'owner_id' and not j ? 'phone') then raise exception 'operator';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 sale:=(public.dsea_action('book',jsonb_build_object('id',slot_id,'name','Sample Guest','phone','0000000000','quantity',1,'customers',3,'total',500))->>'id')::uuid;
 perform public.dsea_action('send','{"body":"Question"}');
 perform set_config('request.jwt.claims',jsonb_build_object('sub',other_id,'role','authenticated')::text,true);
 begin
  perform public.dsea_action('chat',jsonb_build_object('id',guest));
  raise exception 'thread leak';
 exception when raise_exception then if sqlerrm<>'FORBIDDEN' then raise;end if;end;
 begin
  perform public.dsea_action('send',jsonb_build_object('id',guest,'body','spoof'));
  raise exception 'fake reply';
 exception when raise_exception then if sqlerrm<>'FORBIDDEN' then raise;end if;end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
 if public.dsea_action('threads')->0->>'body' is distinct from 'Question' then raise exception 'admin inbox'; end if;
 chk:=public.dsea_action('send',jsonb_build_object('id',guest,'body','Reply'));
 if chk->1->>'from_admin' is distinct from 'true' then raise exception 'admin reply';end if;
 perform public.dsea_action('approve',jsonb_build_object('id',host,'status','active','fee_mode','percent','rate',12));
 if (select commission from dsea_private.bookings where id=sale)<>187.50 then raise exception 'price snapshot';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 if public.dsea_action('mine')->'sales'<>'[]'::jsonb then raise exception 'unearned'; end if;
 perform public.dsea_action('transition',jsonb_build_object('id',sale,'state','confirmed'));
 update dsea_private.slots set departure=now()-interval '1 day' where id=slot_id;
 perform public.dsea_action('transition',jsonb_build_object('id',sale,'state','completed'));
 chk:=public.dsea_action('mine');
 if not chk->'sales' @> '[{"customers":3,"fees":187.5,"gross":500}]' then raise exception 'owner totals';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 if public.dsea_action('mine')->'sales'<>'[]'::jsonb or public.dsea_action('mine')->>'unread'<>'1' then raise exception 'private report';end if;
 chk:=public.dsea_action('chat');
 perform public.dsea_action('read',jsonb_build_object('through',chk->1->>'id'));
 if public.dsea_action('mine')->>'unread'<>'0' then raise exception 'read receipts';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
 if not public.dsea_action('mine')->'sales' @> '[{"customers":3,"fees":187.5,"gross":500}]' then raise exception 'admin totals';end if;
end $$;
select 'passed' as partner_support_tests;
do $$
declare
 host uuid:=gen_random_uuid(); other_host uuid:=gen_random_uuid(); guest uuid:=gen_random_uuid();
 req jsonb; listed uuid; booked_slot uuid;
begin
 insert into dsea_private.partners(uid,company,phone,status) values(host,'Akdeniz','0000000000','active'),(other_host,'Toros','0000000000','active');
 insert into dsea_private.test_photos values('dsea-photos',host::text||'/new-image.jpg');
 req:=jsonb_build_object('title','Deniz turu','port','Kemer','kind','boat','route','Phaselis','info','Test listing','lang','TR',
 'lat',36.59,'lng',30.57,'minutes',210,'meeting','Rıhtım','included','Lunch','excluded','Photo','requirements','Bring towel',
 'perks',jsonb_build_array('meal'),'images',jsonb_build_array(host::text||'/new-image.jpg'),
 'slots',jsonb_build_array(jsonb_build_object('departure',now()+interval '2 days','price',1200,'capacity',6)));
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 begin
  perform public.dsea_action('create',req);
  raise exception 'unapproved listing';
 exception when raise_exception then if sqlerrm<>'FORBIDDEN' then raise; end if; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 listed:=(public.dsea_action('create',req)->>'id')::uuid;
 select id into booked_slot from dsea_private.slots where tour=listed;
 if booked_slot is null or not exists(select from jsonb_array_elements(public.dsea_catalog()) x where x->>'id'=listed::text and x->>'meeting'='Rıhtım' and x->>'included'='Lunch' and not (x?'owner_id')) then raise exception 'listing details';end if;
 req:=req||jsonb_build_object('id',listed,'title','Değişiklik','kind','vip');
 perform set_config('request.jwt.claims',jsonb_build_object('sub',other_host,'role','authenticated')::text,true);
 begin
  perform public.dsea_action('edit_listing',req);
  raise exception 'wrong owner';
 exception when raise_exception then if sqlerrm<>'FORBIDDEN' then raise; end if; end;
 begin
  perform public.dsea_action('create',req);
  raise exception 'wrong photo';
 exception when raise_exception then if sqlerrm<>'PHOTOS' then raise; end if; end;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 perform public.dsea_action('edit_listing',req);
 if not exists(select from dsea_private.tours where id=listed and title='Değişiklik' and kind='boat') or (select count(*) from dsea_private.slots where tour=listed)<>1 then raise exception 'changed inventory'; end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',guest,'role','authenticated')::text,true);
 perform public.dsea_action('book',jsonb_build_object('id',booked_slot,'name','Test User','phone','0000000000','quantity',1,'total',1200));
 perform set_config('request.jwt.claims',jsonb_build_object('sub',host,'role','authenticated')::text,true);
 begin
  perform public.dsea_action('edit_listing',req);
  raise exception 'active booking modified';
 exception when raise_exception then if sqlerrm<>'OPEN_REQUESTS' then raise;end if;end;
end $$;
do $$ 
begin
 if has_table_privilege('anon','dsea_private.map_client','update')
   or has_table_privilege('authenticated','dsea_private.map_client','insert')
   or not has_function_privilege('anon','public.dsea_map_style()','execute')
 then raise exception 'invalid map client grants';end if;
 begin
   insert into dsea_private.map_client(public_token) values('private-value');
   raise exception 'expected public-only token check';
 exception when check_violation then null; end;
end $$;
select 'passed' as listing_tests;
