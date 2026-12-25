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
