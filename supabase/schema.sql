-- ============================================================================
-- TUTORSEM DIGITAL MALL — COMPLETE SUPABASE POSTGRESQL & RLS SCHEMA
-- Safe to run in the Supabase SQL Editor (idempotent; preserves existing data).
-- ============================================================================

-- 0. Extensions
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. Helper Trigger Function: Auto-update `updated_at`
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Tables
-- ----------------------------------------------------------------------------

-- 2.1 User Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text not null,
  email text not null,
  phone text,
  role text check (role in ('customer', 'tenant', 'admin')) default 'customer' not null,
  status text check (status in ('active', 'suspended')) default 'active' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.2 Commercial Departments (text PK supports both seeded 'dept-*' IDs and UUID strings)
create table if not exists public.departments (
  id text primary key default uuid_generate_v4()::text,
  name text not null,
  slug text unique not null,
  description text,
  icon_name text default 'Store',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.3 Rental Plans (Admin-managed pricing & duration; NULL price = admin quote)
create table if not exists public.rental_plans (
  id text primary key,
  name text not null,
  audience_label text,
  price_ngn numeric check (price_ngn is null or price_ngn >= 0),
  duration_days integer default 30 check (duration_days is null or duration_days > 0),
  description text,
  features jsonb default '[]'::jsonb not null,
  max_products integer,
  max_gallery_images integer default 5 not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.4 Businesses (Tenants)
create table if not exists public.businesses (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  slug text unique not null,
  department_id text references public.departments(id) on delete set null,
  description text not null,
  logo_url text,
  logo_initials text,
  brand_color text default '#0B1329',
  cover_banner_url text,
  gallery_urls jsonb default '[]'::jsonb not null,
  email text not null,
  phone text not null,
  whatsapp text,
  address text,
  state text not null default 'Lagos',
  socials jsonb default '{}'::jsonb not null,
  rental_plan_id text references public.rental_plans(id) on delete set null,
  status text check (status in ('pending', 'approved', 'rejected', 'suspended', 'expired')) default 'pending' not null,
  is_verified boolean default false not null,
  is_featured boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone
);

-- 2.5 Storefront Products & Services
create table if not exists public.products (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses(id) on delete cascade not null,
  name text not null,
  description text,
  price numeric not null default 0 check (price >= 0),
  category text default 'General',
  image_url text,
  is_available boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.6 Subscriptions
create table if not exists public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses(id) on delete cascade not null,
  plan_id text references public.rental_plans(id) not null,
  amount_ngn numeric not null check (amount_ngn >= 0),
  status text check (status in ('active', 'pending', 'expired', 'cancelled')) default 'pending' not null,
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  reference text unique not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.7 Payment Records (Verified Server-Side Only via Service Role / Webhook)
create table if not exists public.payment_records (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses(id) on delete cascade not null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  amount_ngn numeric not null check (amount_ngn >= 0),
  status text check (status in ('success', 'pending', 'failed')) default 'pending' not null,
  gateway text default 'Paystack' not null,
  reference text unique not null,
  verified_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.8 Tenant Activity Log
create table if not exists public.tenant_activities (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid references public.businesses(id) on delete cascade not null,
  action text not null,
  detail text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2.9 Website Settings (Single-row configuration table)
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  site_name text default 'TUTORSEM DIGITAL MALL' not null,
  support_email text,
  support_phone text,
  support_address text default 'Lagos & Abuja Commercial Directory, Nigeria',
  paystack_public_key text,
  maintenance_mode boolean default false not null,
  auto_approve_basic boolean default false not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ----------------------------------------------------------------------------
-- 3. Performance Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_businesses_status on public.businesses(status);
create index if not exists idx_businesses_owner on public.businesses(owner_id);
create index if not exists idx_businesses_department on public.businesses(department_id);
create index if not exists idx_businesses_state on public.businesses(state);
create index if not exists idx_businesses_featured on public.businesses(is_featured) where is_featured = true;
create index if not exists idx_products_business on public.products(business_id);
create index if not exists idx_subscriptions_business on public.subscriptions(business_id);
create index if not exists idx_payment_records_business on public.payment_records(business_id);

-- ----------------------------------------------------------------------------
-- 4. Triggers (updated_at + Auth Signup Profile Sync)
-- ----------------------------------------------------------------------------
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_rental_plans_updated_at on public.rental_plans;
create trigger trg_rental_plans_updated_at
  before update on public.rental_plans
  for each row execute function public.set_updated_at();

drop trigger if exists trg_businesses_updated_at on public.businesses;
create trigger trg_businesses_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Automatically create a profile row when a user signs up via Supabase Auth
-- Security: only permits 'customer' or 'tenant' from signup metadata (never 'admin').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'customer');
  if requested_role not in ('customer', 'tenant') then
    requested_role := 'customer';
  end if;

  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    new.raw_user_meta_data->>'phone',
    requested_role
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        phone = coalesce(excluded.phone, public.profiles.phone);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) & Role Helpers
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.rental_plans enable row level security;
alter table public.businesses enable row level security;
alter table public.products enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_records enable row level security;
alter table public.tenant_activities enable row level security;
alter table public.site_settings enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

-- Profiles Policies
drop policy if exists "Users view own profile or admin" on public.profiles;
create policy "Users view own profile or admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own non-admin profile" on public.profiles;
create policy "Users insert own non-admin profile"
  on public.profiles for insert
  with check (auth.uid() = id and role in ('customer', 'tenant'));

drop policy if exists "Users update own profile without changing role" on public.profiles;
create policy "Users update own profile without changing role"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = (select p.role from public.profiles p where p.id = auth.uid())
      and status = (select p.status from public.profiles p where p.id = auth.uid())
    )
  );

-- Departments Policies
drop policy if exists "Public can read departments" on public.departments;
create policy "Public can read departments"
  on public.departments for select
  using (true);

drop policy if exists "Admins manage departments" on public.departments;
create policy "Admins manage departments"
  on public.departments for all
  using (public.is_admin())
  with check (public.is_admin());

-- Rental Plans Policies
drop policy if exists "Public can read rental plans" on public.rental_plans;
create policy "Public can read rental plans"
  on public.rental_plans for select
  using (true);

drop policy if exists "Admins manage rental plans" on public.rental_plans;
create policy "Admins manage rental plans"
  on public.rental_plans for all
  using (public.is_admin())
  with check (public.is_admin());

-- Businesses Policies
drop policy if exists "Public views approved businesses" on public.businesses;
create policy "Public views approved businesses"
  on public.businesses for select
  using (status = 'approved' or auth.uid() = owner_id or public.is_admin());

drop policy if exists "Tenants can register own business" on public.businesses;
create policy "Tenants can register own business"
  on public.businesses for insert
  with check (auth.uid() = owner_id and status = 'pending');

drop policy if exists "Tenants update own business or admin" on public.businesses;
create policy "Tenants update own business or admin"
  on public.businesses for update
  using (auth.uid() = owner_id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = owner_id
      and status = (select b.status from public.businesses b where b.id = businesses.id)
      and is_verified = (select b.is_verified from public.businesses b where b.id = businesses.id)
      and is_featured = (select b.is_featured from public.businesses b where b.id = businesses.id)
    )
  );

drop policy if exists "Admins delete businesses" on public.businesses;
create policy "Admins delete businesses"
  on public.businesses for delete
  using (public.is_admin());

-- Products Policies
drop policy if exists "Public views products of approved businesses" on public.products;
create policy "Public views products of approved businesses"
  on public.products for select
  using (
    exists (
      select 1 from public.businesses b
      where b.id = products.business_id
        and (b.status = 'approved' or b.owner_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Tenants manage own products" on public.products;
create policy "Tenants manage own products"
  on public.products for all
  using (
    exists (
      select 1 from public.businesses b
      where b.id = products.business_id
        and (b.owner_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.businesses b
      where b.id = products.business_id
        and (b.owner_id = auth.uid() or public.is_admin())
    )
  );

-- Subscriptions Policies (Tenants read own; Admins & Server Service Role write)
drop policy if exists "Tenants view own subscriptions" on public.subscriptions;
create policy "Tenants view own subscriptions"
  on public.subscriptions for select
  using (
    exists (
      select 1 from public.businesses b
      where b.id = subscriptions.business_id
        and (b.owner_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Admins manage subscriptions" on public.subscriptions;
create policy "Admins manage subscriptions"
  on public.subscriptions for all
  using (public.is_admin())
  with check (public.is_admin());

-- Payment Records Policies (Tenants read own; Server Service Role / Admins write)
drop policy if exists "Tenants view own payments" on public.payment_records;
create policy "Tenants view own payments"
  on public.payment_records for select
  using (
    exists (
      select 1 from public.businesses b
      where b.id = payment_records.business_id
        and (b.owner_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Admins manage payments" on public.payment_records;
create policy "Admins manage payments"
  on public.payment_records for all
  using (public.is_admin())
  with check (public.is_admin());

-- Tenant Activities Policies
drop policy if exists "Tenants view and log own activity" on public.tenant_activities;
create policy "Tenants view and log own activity"
  on public.tenant_activities for all
  using (
    exists (
      select 1 from public.businesses b
      where b.id = tenant_activities.business_id
        and (b.owner_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.businesses b
      where b.id = tenant_activities.business_id
        and (b.owner_id = auth.uid() or public.is_admin())
    )
  );

-- Site Settings Policies
drop policy if exists "Public reads site settings" on public.site_settings;
create policy "Public reads site settings"
  on public.site_settings for select
  using (true);

drop policy if exists "Admins update site settings" on public.site_settings;
create policy "Admins update site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Storage Bucket & Folder-Scoped Policies (`store-assets`)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read store assets" on storage.objects;
create policy "Public read store assets"
  on storage.objects for select
  using (bucket_id = 'store-assets');

drop policy if exists "Tenants upload images to own business folder" on storage.objects;
create policy "Tenants upload images to own business folder"
  on storage.objects for insert
  with check (
    bucket_id = 'store-assets'
    and auth.role() = 'authenticated'
    and (
      public.is_admin()
      or exists (
        select 1 from public.businesses b
        where b.id::text = (storage.foldername(name))[1]
          and b.owner_id = auth.uid()
      )
    )
  );

drop policy if exists "Tenants update or delete own business images" on storage.objects;
create policy "Tenants update or delete own business images"
  on storage.objects for delete
  using (
    bucket_id = 'store-assets'
    and (
      public.is_admin()
      or exists (
        select 1 from public.businesses b
        where b.id::text = (storage.foldername(name))[1]
          and b.owner_id = auth.uid()
      )
    )
  );

-- ----------------------------------------------------------------------------
-- 7. Initial Seed Data (Departments, Rental Plans, Site Settings)
-- ----------------------------------------------------------------------------
insert into public.departments (id, name, slug, description, icon_name) values
  ('dept-1', 'Fashion & Clothing', 'fashion-clothing', 'Bespoke Ankara tailoring, ready-to-wear native attire, leather footwear, and contemporary Nigerian apparel.', 'Shirt'),
  ('dept-2', 'Technology & Electronics', 'technology-electronics', 'Workstation laptops, flagship smartphones, audio hardware, smart office devices, and certified accessories.', 'Laptop'),
  ('dept-3', 'Food & Restaurants', 'food-restaurants', 'Authentic Nigerian dishes, smoky party jollof, seafood platters, artisanal pastries, and corporate catering.', 'Utensils'),
  ('dept-4', 'Education & Learning', 'education-learning', 'Software engineering academies, UI/UX design cohorts, exam prep, and professional certifications.', 'GraduationCap'),
  ('dept-5', 'Real Estate', 'real-estate', 'Serviced residential apartments, commercial offices, verified land investments, and luxury shortlets.', 'Building'),
  ('dept-6', 'Beauty & Personal Care', 'beauty-personal-care', 'Botanical skincare serums, organic shea formulations, grooming studios, and natural hair care.', 'Sparkles'),
  ('dept-7', 'Professional Services', 'professional-services', 'Corporate law firms, CAC business registration, tax advisory, accounting, and brand consultancy.', 'Briefcase'),
  ('dept-8', 'Entertainment', 'entertainment', 'Event production studios, cinematography, live sound engineering, photography, and stage lighting.', 'Music')
on conflict (id) do nothing;

insert into public.rental_plans (id, name, audience_label, price_ngn, duration_days, description, features, max_products, max_gallery_images) values
  (
    'plan-basic',
    'Basic Business Listing',
    'For emerging Nigerian SMEs & local vendors',
    null,
    30,
    'Essential directory presence with contact cards and product highlights to make your business discoverable across the mall.',
    '["Business name, department & verified location listing", "Business description & basic profile card", "Direct phone, email & WhatsApp inquiry buttons", "Up to 5 business/product gallery pictures", "Inclusion in Explore Businesses search & filters"]'::jsonb,
    5,
    5
  ),
  (
    'plan-full',
    'Full Storefront',
    'For established brands & growing storefronts',
    null,
    30,
    'A complete branded digital showroom inside Tutorsem Digital Mall with dedicated URL, custom banner, and unlimited catalog.',
    '["Everything included in Basic Business Listing", "Dedicated branded storefront URL (/store/your-brand)", "Custom high-resolution cover banner & brand logo lockup", "Unlimited products & services catalog with category filters", "Extended photo gallery & social media links", "Eligibility for Featured Storefronts placement"]'::jsonb,
    null,
    16
  )
on conflict (id) do nothing;

insert into public.site_settings (id, site_name, support_email, support_phone, support_address, maintenance_mode, auto_approve_basic)
values (
  1,
  'TUTORSEM DIGITAL MALL',
  'tutorsemno1@gmail.com',
  '+234 911 527 5892',
  'Head Office: Nigeria · Serving Businesses in Nigeria & Overseas',
  false,
  false
)
on conflict (id) do update
  set support_email = coalesce(nullif(public.site_settings.support_email, ''), excluded.support_email),
      support_phone = coalesce(nullif(public.site_settings.support_phone, ''), excluded.support_phone),
      support_address = excluded.support_address;
