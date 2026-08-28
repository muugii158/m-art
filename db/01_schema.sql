-- =============================================================
-- M-ART — database schema
-- Run this FIRST in the Supabase SQL editor, then 02_rls.sql,
-- then 03_seed.sql.
-- =============================================================

create extension if not exists "pgcrypto";

-- -------------------------------------------------------------
-- Shared helpers
-- -------------------------------------------------------------

-- Keeps updated_at honest without the application having to remember.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -------------------------------------------------------------
-- profiles — one row per signed-in person
-- -------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'buyer'
              check (role in ('buyer', 'artist', 'admin')),
  full_name   text,
  email       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Every new auth user automatically gets a profile as a buyer.
-- Becoming an artist or admin is a deliberate later change.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Is the person making this request an admin?
-- security definer, so it can read profiles without tripping RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- -------------------------------------------------------------
-- artists
-- -------------------------------------------------------------
create table if not exists public.artists (
  id              uuid primary key default gen_random_uuid(),
  profile_id      uuid unique references public.profiles (id) on delete set null,
  slug            text not null unique,
  name_en         text not null,
  name_mn         text not null,
  bio_en          text,
  bio_mn          text,
  portrait_path   text,
  birth_year      int,
  city_en         text,
  city_mn         text,
  website         text,
  instagram       text,
  -- An artist is only visible on the site once approved.
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected')),
  rejection_note  text,
  -- Percent the gallery keeps. Default 10; can be set per artist.
  commission_rate numeric(5, 2) not null default 10.00
                  check (commission_rate >= 0 and commission_rate <= 100),
  is_featured     boolean not null default false,
  joined_at       timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists artists_status_idx on public.artists (status);
create trigger artists_touch
  before update on public.artists
  for each row execute function public.touch_updated_at();

-- The artist record belonging to the person making this request.
create or replace function public.current_artist_id()
returns uuid
language sql
stable
security definer set search_path = public
as $$
  select id from public.artists where profile_id = auth.uid();
$$;

-- -------------------------------------------------------------
-- categories — managed from the admin panel, not hard-coded
-- -------------------------------------------------------------
create table if not exists public.categories (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name_en         text not null,
  name_mn         text not null,
  description_en  text,
  description_mn  text,
  parent_id       uuid references public.categories (id) on delete set null,
  cover_path      text,
  sort_order      int not null default 0,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists categories_sort_idx on public.categories (sort_order);
create trigger categories_touch
  before update on public.categories
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------
-- artworks
-- category_id is NOT NULL and ON DELETE RESTRICT: a work can never be
-- left without a category, and deleting a category forces the admin to
-- move its works somewhere first.
-- -------------------------------------------------------------
create table if not exists public.artworks (
  id              uuid primary key default gen_random_uuid(),
  artist_id       uuid not null references public.artists (id) on delete cascade,
  category_id     uuid not null references public.categories (id) on delete restrict,
  slug            text not null unique,
  title_en        text not null,
  title_mn        text,
  description_en  text,
  description_mn  text,
  year            int,
  medium_en       text,
  medium_mn       text,
  width_cm        numeric(7, 1),
  height_cm       numeric(7, 1),
  depth_cm        numeric(7, 1),
  weight_kg       numeric(7, 2),
  price_usd       numeric(12, 2) check (price_usd >= 0),
  availability    text not null default 'available'
                  check (availability in ('available', 'sold', 'not_for_sale')),
  is_framed       boolean not null default false,
  ships_rolled    boolean not null default true,
  is_signed       boolean not null default true,
  -- Moderation state. Only 'live' works appear on the public site.
  status          text not null default 'draft'
                  check (status in ('draft', 'pending', 'live', 'rejected', 'archived')),
  rejection_note  text,
  is_featured     boolean not null default false,
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists artworks_status_idx   on public.artworks (status);
create index if not exists artworks_artist_idx   on public.artworks (artist_id);
create index if not exists artworks_category_idx on public.artworks (category_id);
create index if not exists artworks_price_idx    on public.artworks (price_usd);

create trigger artworks_touch
  before update on public.artworks
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------
-- artwork_images
-- -------------------------------------------------------------
create table if not exists public.artwork_images (
  id            uuid primary key default gen_random_uuid(),
  artwork_id    uuid not null references public.artworks (id) on delete cascade,
  storage_path  text not null,
  alt_en        text,
  alt_mn        text,
  -- Which part of the image to show when it is cropped, set by
  -- dragging the image in the admin panel. CSS object-position value.
  focal_point   text not null default '50% 50%',
  sort_order    int not null default 0,
  is_primary    boolean not null default false,
  created_at    timestamptz not null default now()
);

create index if not exists artwork_images_artwork_idx
  on public.artwork_images (artwork_id, sort_order);

-- -------------------------------------------------------------
-- tags — cross-cutting labels, separate from the single category
-- -------------------------------------------------------------
create table if not exists public.tags (
  id       uuid primary key default gen_random_uuid(),
  slug     text not null unique,
  name_en  text not null,
  name_mn  text not null,
  kind     text not null default 'theme'
           check (kind in ('medium', 'style', 'theme', 'colour', 'orientation'))
);

create table if not exists public.artwork_tags (
  artwork_id uuid not null references public.artworks (id) on delete cascade,
  tag_id     uuid not null references public.tags (id) on delete cascade,
  primary key (artwork_id, tag_id)
);

-- -------------------------------------------------------------
-- orders
-- -------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id                 uuid primary key default gen_random_uuid(),
  order_number       text not null unique
                     default 'MA-' || nextval('public.order_number_seq'),
  buyer_profile_id   uuid references public.profiles (id) on delete set null,
  buyer_name         text not null,
  buyer_email        text not null,
  buyer_phone        text,
  ship_line1         text,
  ship_line2         text,
  ship_city          text,
  ship_region        text,
  ship_postcode      text,
  ship_country       text,
  subtotal_usd       numeric(12, 2) not null default 0,
  shipping_usd       numeric(12, 2) not null default 0,
  total_usd          numeric(12, 2) not null default 0,
  -- What the buyer actually paid in, for the record.
  paid_currency      text not null default 'USD',
  paid_amount        numeric(14, 2),
  fx_rate_to_usd     numeric(14, 6),
  payment_provider   text check (payment_provider in ('stripe', 'qpay', 'bank_transfer')),
  payment_reference  text,
  status             text not null default 'pending'
                     check (status in ('pending', 'paid', 'packing', 'shipped',
                                       'delivered', 'cancelled', 'refunded')),
  carrier            text,
  tracking_number    text,
  buyer_note         text,
  admin_note         text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists orders_status_idx on public.orders (status);
create trigger orders_touch
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- Commission is frozen onto the line at purchase time, so changing the
-- rate later never rewrites what an artist was already owed.
create table if not exists public.order_items (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references public.orders (id) on delete cascade,
  artwork_id         uuid not null references public.artworks (id) on delete restrict,
  artist_id          uuid not null references public.artists (id) on delete restrict,
  title_snapshot     text not null,
  price_usd          numeric(12, 2) not null,
  commission_rate    numeric(5, 2) not null,
  commission_usd     numeric(12, 2) not null,
  artist_payout_usd  numeric(12, 2) not null,
  payout_status      text not null default 'unpaid'
                     check (payout_status in ('unpaid', 'paid')),
  payout_at          timestamptz,
  created_at         timestamptz not null default now()
);

create index if not exists order_items_order_idx  on public.order_items (order_id);
create index if not exists order_items_artist_idx on public.order_items (artist_id);

-- -------------------------------------------------------------
-- inquiries — "ask a question" / "make an offer"
-- -------------------------------------------------------------
create table if not exists public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  artwork_id  uuid references public.artworks (id) on delete set null,
  kind        text not null default 'question'
              check (kind in ('question', 'offer', 'general')),
  name        text not null,
  email       text not null,
  message     text not null,
  offer_usd   numeric(12, 2),
  status      text not null default 'new'
              check (status in ('new', 'answered', 'closed')),
  created_at  timestamptz not null default now()
);

-- -------------------------------------------------------------
-- favourites
-- -------------------------------------------------------------
create table if not exists public.favourites (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  artwork_id uuid not null references public.artworks (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, artwork_id)
);

-- -------------------------------------------------------------
-- page_sections — this is what the admin Site editor writes to.
-- Each row is one block on one page. `content` is what visitors see;
-- `draft_content` is the unsaved edit. Publishing copies draft over
-- content, so nothing reaches visitors until the admin presses it.
-- -------------------------------------------------------------
create table if not exists public.page_sections (
  id             uuid primary key default gen_random_uuid(),
  page_slug      text not null,
  section_key    text not null,
  section_type   text not null,
  sort_order     int not null default 0,
  is_visible     boolean not null default true,
  content        jsonb not null default '{}'::jsonb,
  draft_content  jsonb,
  updated_by     uuid references public.profiles (id) on delete set null,
  published_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (page_slug, section_key)
);

create index if not exists page_sections_page_idx
  on public.page_sections (page_slug, sort_order);

create trigger page_sections_touch
  before update on public.page_sections
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------
-- settings — commission, FX rate, shipping bands, contact details
-- -------------------------------------------------------------
create table if not exists public.settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create trigger settings_touch
  before update on public.settings
  for each row execute function public.touch_updated_at();

-- -------------------------------------------------------------
-- Storage buckets
-- -------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('portraits', 'portraits', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('site', 'site', true)
on conflict (id) do nothing;
