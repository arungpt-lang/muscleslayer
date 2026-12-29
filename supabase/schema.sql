-- ============================================================
-- MUSCLE SLAYER — Supabase Admin Auth & Profiles Schema
-- Run this once in: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- 1. Admin profile table linked directly to Supabase auth.users
-- Passwords are NEVER stored here; Supabase Auth hashes and secures them.
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null default 'admin' check (role in ('owner', 'admin', 'staff')),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Auto-update updated_at timestamp
create or replace function public.set_admin_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_admin_profiles_updated_at on public.admin_profiles;
create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_admin_updated_at();

-- 3. Auto-create a profile row whenever a new user is added in Supabase Auth
create or replace function public.handle_new_admin_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(
      case
        when (new.raw_user_meta_data->>'role') in ('owner', 'admin', 'staff')
          then new.raw_user_meta_data->>'role'
        else null
      end,
      'admin'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_admin_user();

-- 4. Non-recursive RLS helper functions
create or replace function public.is_gym_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_profiles where id = auth.uid()
  );
$$;

create or replace function public.is_gym_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_profiles where id = auth.uid() and role = 'owner'
  );
$$;

-- 5. Enable Row Level Security (RLS)
alter table public.admin_profiles enable row level security;

-- Authenticated admins can view admin profiles
drop policy if exists "Admins can view profiles" on public.admin_profiles;
create policy "Admins can view profiles"
  on public.admin_profiles
  for select
  to authenticated
  using (public.is_gym_admin() or auth.uid() = id);

-- Any admin can update their own name/phone; owners can update any admin row
drop policy if exists "Admins can update own profile or owner updates any" on public.admin_profiles;
create policy "Admins can update own profile or owner updates any"
  on public.admin_profiles
  for update
  to authenticated
  using (auth.uid() = id or public.is_gym_owner())
  with check (auth.uid() = id or public.is_gym_owner());

-- Prevent non-owners from escalating their own role
-- Allows trusted SQL Editor / service_role calls (where auth.uid() is null) to bootstrap the first owner
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_gym_owner() then
    raise exception 'Only gym owners can change admin roles';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.admin_profiles;
create trigger trg_prevent_role_escalation
  before update on public.admin_profiles
  for each row execute function public.prevent_role_escalation();

-- Owners can remove staff/admin profile rows (auth user deletion stays in Dashboard)
drop policy if exists "Owners can delete non-self profiles" on public.admin_profiles;
create policy "Owners can delete non-self profiles"
  on public.admin_profiles
  for delete
  to authenticated
  using (public.is_gym_owner() and auth.uid() <> id);

-- Backfill any existing Auth users created before this script ran
insert into public.admin_profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  'owner'
from auth.users u
on conflict (id) do nothing;

-- ============================================================
-- 6. SHARED GYM DATA TABLES (Schemes, Members, Equipment, Settings)
-- All protected by RLS so ONLY authenticated gym admins can access.
-- ============================================================

-- 6a. Membership Schemes & Plans
create table if not exists public.schemes (
  id text primary key,
  name text not null,
  duration_days integer not null check (duration_days > 0),
  fee numeric(12, 2) not null default 0,
  badge_color text not null default 'volt',
  perks jsonb not null default '[]'::jsonb,
  description text not null default '',
  is_default boolean not null default false,
  is_popular boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_schemes_updated_at on public.schemes;
create trigger trg_schemes_updated_at
  before update on public.schemes
  for each row execute function public.set_admin_updated_at();

alter table public.schemes enable row level security;

drop policy if exists "Admins manage schemes" on public.schemes;
create policy "Admins manage schemes"
  on public.schemes
  for all
  to authenticated
  using (public.is_gym_admin())
  with check (public.is_gym_admin());

-- 6b. Gymmers (Members) & Append-Only Payment History
create table if not exists public.members (
  id text primary key,
  unique_id text unique not null,
  full_name text not null,
  dob text not null,
  address text not null,
  phone text not null,
  date_of_payment text not null,
  scheme_id text not null,
  scheme_name text not null,
  duration_days integer not null check (duration_days > 0),
  fee_paid numeric(12, 2) not null default 0,
  payment_mode text not null default 'UPI',
  expiry_date text not null,
  payment_history jsonb not null default '[]'::jsonb,
  goal_tag text,
  photo_data_url text,
  alert_contacted_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_members_expiry_date on public.members (expiry_date);
create index if not exists idx_members_unique_id on public.members (unique_id);
create index if not exists idx_members_phone on public.members (phone);

drop trigger if exists trg_members_updated_at on public.members;
create trigger trg_members_updated_at
  before update on public.members
  for each row execute function public.set_admin_updated_at();

alter table public.members enable row level security;

drop policy if exists "Admins manage members" on public.members;
create policy "Admins manage members"
  on public.members
  for all
  to authenticated
  using (public.is_gym_admin())
  with check (public.is_gym_admin());

-- 6c. Equipment & Maintenance Logs
create table if not exists public.equipment (
  id text primary key,
  name text not null,
  brand_model text not null default '',
  quantity integer not null default 1 check (quantity >= 0),
  zone text not null,
  summary_category text not null,
  icon_key text not null,
  health_percent integer not null default 100 check (health_percent between 0 and 100),
  status text not null default 'Operational',
  target_muscles jsonb not null default '[]'::jsonb,
  specs text not null default '',
  last_serviced text not null,
  maintenance_logs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_equipment_updated_at on public.equipment;
create trigger trg_equipment_updated_at
  before update on public.equipment
  for each row execute function public.set_admin_updated_at();

alter table public.equipment enable row level security;

drop policy if exists "Admins manage equipment" on public.equipment;
create policy "Admins manage equipment"
  on public.equipment
  for all
  to authenticated
  using (public.is_gym_admin())
  with check (public.is_gym_admin());

-- 6d. Single-Row Gym Settings
create table if not exists public.gym_settings (
  id integer primary key default 1 check (id = 1),
  gym_name text not null default 'MUSCLE SLAYER',
  tagline text not null default 'GYM MANAGEMENT SYSTEM • CHENNAI',
  city text not null default 'Chennai',
  phone text not null default '9840011223',
  address text not null default '124 Anna Salai, T. Nagar, Chennai 600017',
  logo_data_url text,
  alert_threshold_days integer not null default 5 check (alert_threshold_days between 1 and 30),
  whatsapp_template text not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_gym_settings_updated_at on public.gym_settings;
create trigger trg_gym_settings_updated_at
  before update on public.gym_settings
  for each row execute function public.set_admin_updated_at();

alter table public.gym_settings enable row level security;

drop policy if exists "Admins manage settings" on public.gym_settings;
create policy "Admins manage settings"
  on public.gym_settings
  for all
  to authenticated
  using (public.is_gym_admin())
  with check (public.is_gym_admin());

-- ============================================================
-- 7. EXPLICIT ROLE GRANTS (Required alongside RLS policies)
-- Prevents "permission denied for table ..." errors in Postgres
-- ============================================================
grant usage on schema public to authenticated;

grant execute on function public.is_gym_admin() to authenticated;
grant execute on function public.is_gym_owner() to authenticated;

grant select, update, delete on table public.admin_profiles to authenticated;
grant select, insert, update, delete on table public.schemes to authenticated;
grant select, insert, update, delete on table public.members to authenticated;
grant select, insert, update, delete on table public.equipment to authenticated;
grant select, insert, update, delete on table public.gym_settings to authenticated;

-- Ensure existing auth users are always present in admin_profiles
insert into public.admin_profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1)),
  'owner'
from auth.users u
on conflict (id) do nothing;


