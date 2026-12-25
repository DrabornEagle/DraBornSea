-- Test-only Supabase interfaces for a disposable, empty PostgreSQL instance.
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key,email text);
create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
create schema realtime;
create function realtime.send(jsonb,text,text,boolean) returns void language plpgsql as $$begin return;end$$;
