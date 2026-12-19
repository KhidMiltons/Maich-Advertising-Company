-- Hadash Vision Technologies Ltd
-- Initial application schema. Apply only to the dedicated Hadash Vision Supabase project.
-- Authorization is based on trusted app_metadata claims, never user-editable user_metadata.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  organization_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.screens (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  corridor text not null,
  district text not null,
  category text not null check (category in ('Outdoor Billboard','Urban Facade','Indoor Stage','Retail & Corner')),
  status text not null default 'Scheduled' check (status in ('Active','Maintenance','Scheduled')),
  pixel_pitch text not null,
  dimensions_meters text not null,
  resolution_px text,
  brightness_nits integer not null default 0 check (brightness_nits >= 0),
  daily_impressions bigint not null default 0 check (daily_impressions >= 0),
  weekly_rate_kes numeric(12,2) not null check (weekly_rate_kes >= 0),
  spot_duration_sec integer not null default 15 check (spot_duration_sec > 0),
  max_slots integer not null default 1 check (max_slots > 0),
  operating_hours text,
  facing_direction text,
  image_url text,
  image_alt text,
  spec_notes text,
  installed_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaign_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  client_user_id uuid references auth.users(id) on delete set null,
  client_name text not null,
  contact_person text not null,
  email text not null,
  phone text not null,
  brand_title text not null,
  creative_headline text,
  screen_id uuid references public.screens(id) on delete set null,
  requested_slots integer not null check (requested_slots > 0),
  duration_weeks integer not null check (duration_weeks > 0),
  requested_start_date date not null,
  include_vat boolean not null default true,
  quoted_total_kes numeric(12,2) not null check (quoted_total_kes >= 0),
  estimated_impressions bigint not null default 0 check (estimated_impressions >= 0),
  notes text,
  status text not null default 'Pending' check (status in ('Pending','Reviewed','Approved','Declined')),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  request_id uuid unique references public.campaign_requests(id) on delete set null,
  client_user_id uuid references auth.users(id) on delete set null,
  screen_id uuid references public.screens(id) on delete set null,
  brand_title text not null,
  slots integer not null check (slots > 0),
  duration_weeks integer not null check (duration_weeks > 0),
  start_date date not null,
  total_kes numeric(12,2) not null check (total_kes >= 0),
  estimated_impressions bigint not null default 0 check (estimated_impressions >= 0),
  plays_logged bigint not null default 0 check (plays_logged >= 0),
  status text not null default 'Scheduled' check (status in ('Pending','Scheduled','Active','Completed','Cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  client_name text not null,
  email text not null,
  phone text not null,
  service_type text not null check (service_type in ('LED Screen Purchase','Installation & Setup','Maintenance & Support','Outdoor Ad Campaign')),
  screen_location text not null,
  priority text not null default 'Standard' check (priority in ('Standard','Urgent')),
  description text not null,
  status text not null default 'Open' check (status in ('Open','In Progress','Resolved','Declined')),
  assigned_to uuid references auth.users(id) on delete set null,
  client_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.installation_jobs (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  client_user_id uuid references auth.users(id) on delete set null,
  screen_id uuid references public.screens(id) on delete set null,
  site_address text not null,
  scope_of_work text not null,
  scheduled_for timestamptz,
  status text not null default 'Requested' check (status in ('Requested','Approved','Scheduled','In Progress','Completed','Cancelled')),
  completion_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists campaigns_client_user_idx on public.campaigns(client_user_id);
create index if not exists campaigns_status_idx on public.campaigns(status);
create index if not exists campaign_requests_status_idx on public.campaign_requests(status);
create index if not exists service_requests_status_idx on public.service_requests(status);
create index if not exists service_requests_client_user_idx on public.service_requests(client_user_id);
create index if not exists installation_jobs_client_user_idx on public.installation_jobs(client_user_id);

alter table public.profiles enable row level security;
alter table public.screens enable row level security;
alter table public.campaign_requests enable row level security;
alter table public.campaigns enable row level security;
alter table public.service_requests enable row level security;
alter table public.installation_jobs enable row level security;
alter table public.audit_log enable row level security;

-- Public website may display only active inventory.
create policy "Public can view active screens" on public.screens
  for select to anon, authenticated using (status = 'Active');

-- Authenticated clients can view their own profile; admins can view all profiles.
create policy "Users read own profile or admin reads all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Users create own profile" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

create policy "Users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Admins manage profiles" on public.profiles
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Anonymous visitors may submit requests, but cannot read or enumerate submissions.
create policy "Public may submit campaign requests" on public.campaign_requests
  for insert to anon
  with check (client_user_id is null and status = 'Pending' and reviewed_by is null and reviewed_at is null);

create policy "Signed-in clients submit campaign requests" on public.campaign_requests
  for insert to authenticated
  with check (client_user_id = (select auth.uid()) and status = 'Pending' and reviewed_by is null and reviewed_at is null);

create policy "Clients read own campaign requests" on public.campaign_requests
  for select to authenticated
  using (client_user_id = (select auth.uid()));

create policy "Public may submit service requests" on public.service_requests
  for insert to anon
  with check (status = 'Open' and assigned_to is null and client_user_id is null);

create policy "Signed-in clients submit service requests" on public.service_requests
  for insert to authenticated
  with check (status = 'Open' and assigned_to is null and client_user_id = (select auth.uid()));

-- Client data is scoped by auth.uid(); trusted admins manage all operational records.
create policy "Clients read own campaigns and admins read all" on public.campaigns
  for select to authenticated
  using (client_user_id = (select auth.uid()) or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins manage screens" on public.screens
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins manage campaign requests" on public.campaign_requests
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins manage campaigns" on public.campaigns
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Clients read own service requests and admins manage all" on public.service_requests
  for select to authenticated
  using (client_user_id = (select auth.uid()) or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins update service requests" on public.service_requests
  for update to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Clients read own installation jobs and admins manage all" on public.installation_jobs
  for select to authenticated
  using (client_user_id = (select auth.uid()) or (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins manage installation jobs" on public.installation_jobs
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins read audit log" on public.audit_log
  for select to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins insert audit log" on public.audit_log
  for insert to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- No policies permit public reads of requests, clients, or audit history.
