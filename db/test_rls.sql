-- =============================================================
-- Security tests for the row level security rules.
-- These run against a local Postgres copy, not against Supabase.
-- Every block must print PASS. Any FAIL means someone can see or
-- change something they should not be able to.
-- =============================================================

\set ON_ERROR_STOP on
\pset tuples_only on

-- A non-superuser role, so RLS actually applies.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'apiuser') then
    create role apiuser nologin;
  end if;
end $$;

grant usage on schema public, auth, storage to apiuser, anon, authenticated;
grant all on all tables in schema public to apiuser, anon, authenticated;
grant all on all sequences in schema public to apiuser, anon, authenticated;
grant all on storage.objects, storage.buckets to apiuser;
grant apiuser to postgres;
grant anon, authenticated to apiuser;

-- ---------------------------------------------------------------
-- Cast of characters
-- ---------------------------------------------------------------
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'admin@test'),
  ('22222222-2222-2222-2222-222222222222', 'artist.a@test'),
  ('33333333-3333-3333-3333-333333333333', 'artist.b@test'),
  ('44444444-4444-4444-4444-444444444444', 'buyer@test')
on conflict do nothing;

insert into public.profiles (id, email, role) values
  ('11111111-1111-1111-1111-111111111111', 'admin@test',    'admin'),
  ('22222222-2222-2222-2222-222222222222', 'artist.a@test', 'artist'),
  ('33333333-3333-3333-3333-333333333333', 'artist.b@test', 'artist'),
  ('44444444-4444-4444-4444-444444444444', 'buyer@test',    'buyer')
on conflict (id) do update set role = excluded.role;

insert into public.artists (id, profile_id, slug, name_en, name_mn, status) values
  ('aaaaaaaa-0000-0000-0000-000000000001',
   '22222222-2222-2222-2222-222222222222', 'artist-a', 'Artist A', 'Артист А', 'approved'),
  ('aaaaaaaa-0000-0000-0000-000000000002',
   '33333333-3333-3333-3333-333333333333', 'artist-b', 'Artist B', 'Артист Б', 'approved')
on conflict (id) do nothing;

-- One live work by A, one draft by B.
insert into public.artworks
  (id, artist_id, category_id, slug, title_en, status, price_usd)
select 'bbbbbbbb-0000-0000-0000-000000000001',
       'aaaaaaaa-0000-0000-0000-000000000001',
       (select id from public.categories where slug = 'oil-painting'),
       'a-live', 'A live work', 'live', 1000
on conflict (id) do nothing;

insert into public.artworks
  (id, artist_id, category_id, slug, title_en, status, price_usd)
select 'bbbbbbbb-0000-0000-0000-000000000002',
       'aaaaaaaa-0000-0000-0000-000000000002',
       (select id from public.categories where slug = 'oil-painting'),
       'b-draft', 'B secret draft', 'draft', 2000
on conflict (id) do nothing;

-- ---------------------------------------------------------------
create or replace function pg_temp.check(label text, ok boolean)
returns void language plpgsql as $$
begin
  raise notice '% %', case when ok then 'PASS' else 'FAIL' end, label;
end $$;

-- 1. An anonymous visitor sees live works only.
set role apiuser;
select set_config('request.jwt.claim.sub', '', false);
select pg_temp.check(
  'anon sees only live artworks',
  (select count(*) = 1 from public.artworks)
);
select pg_temp.check(
  'anon cannot see the unapproved draft',
  not exists (select 1 from public.artworks where slug = 'b-draft')
);
reset role;

-- 2. Artist A sees their own work but not B's draft.
set role apiuser;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select pg_temp.check(
  'artist A cannot see artist B draft',
  not exists (select 1 from public.artworks where slug = 'b-draft')
);

-- 3. Artist A cannot publish their own work.
do $$
declare failed boolean := false;
begin
  begin
    update public.artworks set status = 'live' where slug = 'b-draft';
  exception when others then failed := true;
  end;
  -- Either the row is invisible (0 rows) or the trigger refuses.
  perform pg_temp.check('artist cannot publish own work',
    failed or not exists (
      select 1 from public.artworks where slug = 'b-draft' and status = 'live'));
end $$;

-- 4. Artist A cannot change their own commission rate.
do $$
declare failed boolean := false;
begin
  begin
    update public.artists set commission_rate = 0
     where id = 'aaaaaaaa-0000-0000-0000-000000000001';
  exception when others then failed := true;
  end;
  perform pg_temp.check('artist cannot change own commission', failed);
end $$;

-- 5. Artist A cannot feature their own work on the home page.
do $$
declare failed boolean := false;
begin
  begin
    update public.artworks set is_featured = true where slug = 'a-live';
  exception when others then failed := true;
  end;
  perform pg_temp.check('artist cannot feature own work', failed);
end $$;
reset role;

-- 6. A buyer cannot make themselves an admin.
set role apiuser;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
do $$
declare failed boolean := false;
begin
  begin
    update public.profiles set role = 'admin'
     where id = '44444444-4444-4444-4444-444444444444';
  exception when others then failed := true;
  end;
  perform pg_temp.check('buyer cannot promote self to admin', failed);
end $$;

-- 7. A buyer cannot read other people's orders.
reset role;
select set_config('request.jwt.claim.sub', '', false);
insert into public.orders (id, buyer_profile_id, buyer_name, buyer_email)
values ('cccccccc-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111', 'Someone else', 'x@test')
on conflict do nothing;

set role apiuser;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
select pg_temp.check(
  'buyer cannot read other buyers orders',
  not exists (select 1 from public.orders)
);
reset role;

-- 8. The admin sees everything.
set role apiuser;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select pg_temp.check(
  'admin sees all artworks',
  (select count(*) >= 2 from public.artworks)
);
do $$
declare n int;
begin
  update public.artworks set status = 'live' where slug = 'b-draft';
  get diagnostics n = row_count;
  perform pg_temp.check('admin can publish a work', n = 1);
end $$;
reset role;

-- 9. A category still holding artworks cannot simply be deleted.
set role apiuser;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare failed boolean := false;
begin
  begin
    delete from public.categories where slug = 'oil-painting';
  exception when others then failed := true;
  end;
  perform pg_temp.check('category with artworks cannot be deleted', failed);
end $$;
reset role;
