-- Runtime configuration for the public Mapbox Styles API, after schema.sql.
-- Provision a PUBLIC browser token separately. Never store a secret token here.
begin;
create table dsea_private.map_client (
  singleton boolean primary key default true check(singleton),
  public_token text not null check(public_token ~ '^pk\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$' and length(public_token) <= 1024)
);
alter table dsea_private.map_client enable row level security;
revoke all on dsea_private.map_client from public, anon, authenticated;
grant select(public_token) on dsea_private.map_client to anon, authenticated;
create policy dsea_map_read on dsea_private.map_client for select to anon,authenticated using (true);
create function public.dsea_map_style() returns text language sql stable security invoker set search_path='' as $$
  select public_token from dsea_private.map_client limit 1
$$;
revoke execute on function public.dsea_map_style() from public;
grant execute on function public.dsea_map_style() to anon,authenticated;
notify pgrst,'reload schema';
commit;
