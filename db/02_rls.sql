-- =============================================================
-- M-ART — row level security
-- Run this AFTER 01_schema.sql.
--
-- The rule of the house: the database decides who may see and change
-- what. Even if a bug in the website asks for the wrong thing, Postgres
-- refuses. Nothing here trusts the browser.
--
--   visitor  — sees only approved artists and 'live' artworks
--   artist   — sees and edits only their own record and their own works
--   admin    — sees and does everything
-- =============================================================

alter table public.profiles       enable row level security;
alter table public.artists        enable row level security;
alter table public.categories     enable row level security;
alter table public.artworks       enable row level security;
alter table public.artwork_images enable row level security;
alter table public.tags           enable row level security;
alter table public.artwork_tags   enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.inquiries      enable row level security;
alter table public.favourites     enable row level security;
alter table public.page_sections  enable row level security;
alter table public.settings       enable row level security;

-- -------------------------------------------------------------
-- profiles
-- -------------------------------------------------------------
drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Note: a person cannot promote themselves. profiles_update_self lets
-- them edit their own row, but role changes are blocked by the trigger
-- below — only an admin may change a role.
create or replace function public.guard_role_change()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- auth.uid() is null for server-side work (the SQL editor, the
  -- service-role key, migrations). Row level security already stops an
  -- anonymous web request from reaching any profile row, so the only
  -- callers that land here with no user are trusted ones.
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Only an admin can change a role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.guard_role_change();

-- -------------------------------------------------------------
-- artists
-- -------------------------------------------------------------
drop policy if exists artists_public_read on public.artists;
create policy artists_public_read on public.artists
  for select using (
    status = 'approved'
    or profile_id = auth.uid()
    or public.is_admin()
  );

-- Anyone signed in may apply, but only for themselves, and only as
-- 'pending' — an applicant cannot approve themselves.
drop policy if exists artists_apply on public.artists;
create policy artists_apply on public.artists
  for insert to authenticated
  with check (profile_id = auth.uid() and status = 'pending');

drop policy if exists artists_update_own on public.artists;
create policy artists_update_own on public.artists
  for update using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

drop policy if exists artists_admin_all on public.artists;
create policy artists_admin_all on public.artists
  for all using (public.is_admin()) with check (public.is_admin());

-- An artist may edit their profile but not their own approval status
-- or their own commission rate.
create or replace function public.guard_artist_fields()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status is distinct from old.status then
      raise exception 'Only an admin can change an artist status';
    end if;
    if new.commission_rate is distinct from old.commission_rate then
      raise exception 'Only an admin can change the commission rate';
    end if;
    if new.is_featured is distinct from old.is_featured then
      raise exception 'Only an admin can feature an artist';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists artists_guard on public.artists;
create trigger artists_guard
  before update on public.artists
  for each row execute function public.guard_artist_fields();

-- -------------------------------------------------------------
-- categories, tags — everyone reads, admin writes
-- -------------------------------------------------------------
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories
  for select using (is_active or public.is_admin());

drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists tags_read on public.tags;
create policy tags_read on public.tags for select using (true);

drop policy if exists tags_admin on public.tags;
create policy tags_admin on public.tags
  for all using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------
-- artworks
-- -------------------------------------------------------------
drop policy if exists artworks_public_read on public.artworks;
create policy artworks_public_read on public.artworks
  for select using (
    status = 'live'
    or artist_id = public.current_artist_id()
    or public.is_admin()
  );

drop policy if exists artworks_artist_insert on public.artworks;
create policy artworks_artist_insert on public.artworks
  for insert to authenticated
  with check (
    artist_id = public.current_artist_id()
    and status in ('draft', 'pending')
  );

drop policy if exists artworks_artist_update on public.artworks;
create policy artworks_artist_update on public.artworks
  for update using (artist_id = public.current_artist_id())
  with check (artist_id = public.current_artist_id());

drop policy if exists artworks_artist_delete on public.artworks;
create policy artworks_artist_delete on public.artworks
  for delete using (
    artist_id = public.current_artist_id() and status in ('draft', 'rejected')
  );

drop policy if exists artworks_admin_all on public.artworks;
create policy artworks_admin_all on public.artworks
  for all using (public.is_admin()) with check (public.is_admin());

-- An artist may submit work, but only an admin can publish it.
-- They also cannot feature their own work on the home page.
create or replace function public.guard_artwork_fields()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status is distinct from old.status
       and new.status not in ('draft', 'pending') then
      raise exception 'Only an admin can publish or reject an artwork';
    end if;
    if new.is_featured is distinct from old.is_featured then
      raise exception 'Only an admin can feature an artwork';
    end if;
  end if;

  -- Stamp the publication date the first time it goes live.
  if new.status = 'live' and old.status is distinct from 'live' then
    new.published_at := coalesce(new.published_at, now());
  end if;

  return new;
end;
$$;

drop trigger if exists artworks_guard on public.artworks;
create trigger artworks_guard
  before update on public.artworks
  for each row execute function public.guard_artwork_fields();

-- -------------------------------------------------------------
-- artwork_images — follow the artwork they belong to
-- -------------------------------------------------------------
drop policy if exists artwork_images_read on public.artwork_images;
create policy artwork_images_read on public.artwork_images
  for select using (
    exists (
      select 1 from public.artworks a
      where a.id = artwork_id
        and (a.status = 'live'
             or a.artist_id = public.current_artist_id()
             or public.is_admin())
    )
  );

drop policy if exists artwork_images_write on public.artwork_images;
create policy artwork_images_write on public.artwork_images
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.artworks a
      where a.id = artwork_id and a.artist_id = public.current_artist_id()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.artworks a
      where a.id = artwork_id and a.artist_id = public.current_artist_id()
    )
  );

drop policy if exists artwork_tags_read on public.artwork_tags;
create policy artwork_tags_read on public.artwork_tags
  for select using (true);

drop policy if exists artwork_tags_write on public.artwork_tags;
create policy artwork_tags_write on public.artwork_tags
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.artworks a
      where a.id = artwork_id and a.artist_id = public.current_artist_id()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.artworks a
      where a.id = artwork_id and a.artist_id = public.current_artist_id()
    )
  );

-- -------------------------------------------------------------
-- orders — a buyer sees their own; an artist never sees a buyer's
-- personal details, only their own sales through order_items.
-- Orders are created server-side after payment, never by the browser.
-- -------------------------------------------------------------
drop policy if exists orders_read_own on public.orders;
create policy orders_read_own on public.orders
  for select using (buyer_profile_id = auth.uid() or public.is_admin());

drop policy if exists orders_admin_all on public.orders;
create policy orders_admin_all on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_items_read on public.order_items;
create policy order_items_read on public.order_items
  for select using (
    public.is_admin()
    or artist_id = public.current_artist_id()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and o.buyer_profile_id = auth.uid()
    )
  );

drop policy if exists order_items_admin on public.order_items;
create policy order_items_admin on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------
-- inquiries — anyone may send one, only staff may read them
-- -------------------------------------------------------------
drop policy if exists inquiries_insert on public.inquiries;
create policy inquiries_insert on public.inquiries
  for insert to anon, authenticated with check (true);

drop policy if exists inquiries_admin on public.inquiries;
create policy inquiries_admin on public.inquiries
  for all using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------
-- favourites — strictly private to each person
-- -------------------------------------------------------------
drop policy if exists favourites_own on public.favourites;
create policy favourites_own on public.favourites
  for all using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- -------------------------------------------------------------
-- page_sections — visitors read the published content of visible
-- blocks; only an admin reads drafts or writes anything.
-- -------------------------------------------------------------
drop policy if exists page_sections_read on public.page_sections;
create policy page_sections_read on public.page_sections
  for select using (is_visible or public.is_admin());

drop policy if exists page_sections_admin on public.page_sections;
create policy page_sections_admin on public.page_sections
  for all using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------
-- settings — public keys are readable, the rest is admin only
-- -------------------------------------------------------------
drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings
  for select using (key like 'public.%' or public.is_admin());

drop policy if exists settings_admin on public.settings;
create policy settings_admin on public.settings
  for all using (public.is_admin()) with check (public.is_admin());

-- -------------------------------------------------------------
-- Storage
-- Images are world-readable (they are meant to be seen). Uploading and
-- deleting is limited to signed-in artists and admins.
-- -------------------------------------------------------------
drop policy if exists storage_public_read on storage.objects;
create policy storage_public_read on storage.objects
  for select using (bucket_id in ('artworks', 'portraits', 'site'));

drop policy if exists storage_authenticated_write on storage.objects;
create policy storage_authenticated_write on storage.objects
  for insert to authenticated
  with check (bucket_id in ('artworks', 'portraits'));

drop policy if exists storage_owner_update on storage.objects;
create policy storage_owner_update on storage.objects
  for update to authenticated
  using (owner = auth.uid() or public.is_admin());

drop policy if exists storage_owner_delete on storage.objects;
create policy storage_owner_delete on storage.objects
  for delete to authenticated
  using (owner = auth.uid() or public.is_admin());

drop policy if exists storage_admin_site on storage.objects;
create policy storage_admin_site on storage.objects
  for all to authenticated
  using (bucket_id = 'site' and public.is_admin())
  with check (bucket_id = 'site' and public.is_admin());
