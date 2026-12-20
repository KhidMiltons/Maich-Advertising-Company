-- Hadash Vision Technologies Ltd
-- Initial secure operations schema (PostgreSQL 17).
-- Authorization trusts only Supabase app_metadata.role, never user-editable user_metadata.
-- Public website forms create enquiries only; quote values and live campaigns are staff-controlled.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 160),
  phone text check (phone is null or char_length(phone) <= 40),
  company_name text check (company_name is null or char_length(company_name) <= 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.staff_directory (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 160),
  email text not null unique check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 40),
  role text not null check (role in ('admin','sales','operations','technician')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.screens (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (char_length(code) <= 40),
  name text not null check (char_length(name) between 1 and 160),
  corridor text not null check (char_length(corridor) <= 160),
  district text not null check (char_length(district) <= 120),
  category text not null check (category in ('Outdoor Billboard','Urban Facade','Indoor Stage','Retail & Corner')),
  status text not null default 'Scheduled' check (status in ('Active','Maintenance','Scheduled')),
  pixel_pitch text not null check (char_length(pixel_pitch) <= 80),
  dimensions_meters text not null check (char_length(dimensions_meters) <= 80),
  resolution_px text check (resolution_px is null or char_length(resolution_px) <= 80),
  brightness_nits integer not null default 0 check (brightness_nits >= 0),
  daily_impressions bigint not null default 0 check (daily_impressions >= 0),
  weekly_rate_kes numeric(12,2) not null check (weekly_rate_kes >= 0),
  spot_duration_sec integer not null default 15 check (spot_duration_sec between 1 and 300),
  max_slots integer not null default 1 check (max_slots between 1 and 100),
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
  reference_code text not null unique default (
    'HV-ENQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  client_user_id uuid references auth.users(id) on delete set null,
  client_name text not null check (char_length(client_name) between 1 and 180),
  contact_person text not null check (char_length(contact_person) between 1 and 160),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) <= 40),
  brand_title text not null check (char_length(brand_title) between 1 and 180),
  creative_headline text check (creative_headline is null or char_length(creative_headline) <= 300),
  screen_id uuid references public.screens(id) on delete set null,
  requested_location text check (requested_location is null or char_length(requested_location) <= 240),
  requested_slots integer not null default 1 check (requested_slots between 1 and 100),
  duration_weeks integer not null check (duration_weeks between 1 and 104),
  requested_start_date date not null,
  include_vat boolean not null default true,
  notes text check (notes is null or char_length(notes) <= 4000),
  status text not null default 'Pending'
    check (status in ('Pending','In Review','Quoted','Approved','Declined','Cancelled')),
  quoted_subtotal_kes numeric(12,2) check (quoted_subtotal_kes is null or quoted_subtotal_kes >= 0),
  quoted_discount_pct numeric(5,2) check (quoted_discount_pct is null or quoted_discount_pct between 0 and 100),
  quoted_vat_kes numeric(12,2) check (quoted_vat_kes is null or quoted_vat_kes >= 0),
  quoted_total_kes numeric(12,2) check (quoted_total_kes is null or quoted_total_kes >= 0),
  estimated_impressions bigint check (estimated_impressions is null or estimated_impressions >= 0),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default (
    'HV-CMP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  request_id uuid unique references public.campaign_requests(id) on delete set null,
  client_user_id uuid references auth.users(id) on delete set null,
  screen_id uuid references public.screens(id) on delete set null,
  brand_title text not null check (char_length(brand_title) between 1 and 180),
  slots integer not null check (slots between 1 and 100),
  duration_weeks integer not null check (duration_weeks between 1 and 104),
  start_date date not null,
  base_subtotal_kes numeric(12,2) not null check (base_subtotal_kes >= 0),
  discount_pct numeric(5,2) not null default 0 check (discount_pct between 0 and 100),
  include_vat boolean not null default true,
  vat_rate_pct numeric(5,2) not null default 16 check (vat_rate_pct between 0 and 100),
  vat_amount_kes numeric(12,2) not null default 0 check (vat_amount_kes >= 0),
  total_kes numeric(12,2) not null check (total_kes >= 0),
  estimated_impressions bigint not null default 0 check (estimated_impressions >= 0),
  plays_logged bigint not null default 0 check (plays_logged >= 0),
  status text not null default 'Scheduled'
    check (status in ('Draft','Scheduled','Active','Completed','Cancelled')),
  notes text check (notes is null or char_length(notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default (
    'HV-SRV-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  client_user_id uuid references auth.users(id) on delete set null,
  client_name text not null check (char_length(client_name) between 1 and 180),
  email text not null check (char_length(email) <= 254),
  phone text not null check (char_length(phone) <= 40),
  service_type text not null check (service_type in ('LED Screen Purchase','Installation & Setup','Maintenance & Support','Outdoor Ad Campaign')),
  screen_location text not null check (char_length(screen_location) between 1 and 240),
  priority text not null default 'Standard' check (priority in ('Standard','Urgent')),
  description text not null check (char_length(description) between 10 and 4000),
  status text not null default 'Open' check (status in ('Open','In Progress','Resolved','Declined')),
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.installation_jobs (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default (
    'HV-INS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  ),
  client_user_id uuid references auth.users(id) on delete set null,
  screen_id uuid references public.screens(id) on delete set null,
  site_address text not null check (char_length(site_address) between 1 and 500),
  scope_of_work text not null check (char_length(scope_of_work) between 1 and 4000),
  scheduled_for timestamptz,
  status text not null default 'Requested'
    check (status in ('Requested','Approved','Scheduled','In Progress','Completed','Cancelled')),
  assigned_to uuid references auth.users(id) on delete set null,
  completion_notes text check (completion_notes is null or char_length(completion_notes) <= 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null check (char_length(action) <= 100),
  entity_type text not null check (char_length(entity_type) <= 100),
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists staff_directory_role_active_idx on public.staff_directory(role, is_active);
create index if not exists screens_status_category_idx on public.screens(status, category);
create index if not exists campaign_requests_client_idx on public.campaign_requests(client_user_id, created_at desc);
create index if not exists campaign_requests_status_idx on public.campaign_requests(status, created_at desc);
create index if not exists campaigns_client_idx on public.campaigns(client_user_id, start_date desc);
create index if not exists campaigns_status_idx on public.campaigns(status, start_date);
create index if not exists service_requests_client_idx on public.service_requests(client_user_id, created_at desc);
create index if not exists service_requests_status_idx on public.service_requests(status, created_at desc);
create index if not exists service_requests_assignee_idx on public.service_requests(assigned_to, status);
create index if not exists installation_jobs_client_idx on public.installation_jobs(client_user_id, created_at desc);
create index if not exists installation_jobs_assignee_idx on public.installation_jobs(assigned_to, status);
create index if not exists audit_log_created_idx on public.audit_log(created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger screens_set_updated_at before update on public.screens
for each row execute function public.set_updated_at();
create trigger campaign_requests_set_updated_at before update on public.campaign_requests
for each row execute function public.set_updated_at();
create trigger campaigns_set_updated_at before update on public.campaigns
for each row execute function public.set_updated_at();
create trigger service_requests_set_updated_at before update on public.service_requests
for each row execute function public.set_updated_at();
create trigger installation_jobs_set_updated_at before update on public.installation_jobs
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.staff_directory enable row level security;
alter table public.screens enable row level security;
alter table public.campaign_requests enable row level security;
alter table public.campaigns enable row level security;
alter table public.service_requests enable row level security;
alter table public.installation_jobs enable row level security;
alter table public.audit_log enable row level security;

create trigger staff_directory_set_updated_at before update on public.staff_directory
for each row execute function public.set_updated_at();

create policy "Staff directory visible to authorised staff"
on public.staff_directory for select to authenticated
using (
  ((select auth.jwt()) -> 'app_metadata' ->> 'role') in ('admin','operations')
  or user_id = (select auth.uid())
);
create policy "Admins add staff directory entries"
on public.staff_directory for insert to authenticated
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins update staff directory entries"
on public.staff_directory for update to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins remove staff directory entries"
on public.staff_directory for delete to authenticated
using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- Public website: only active screen listings are visible.
create policy "Public read active screens" on public.screens
for select to anon, authenticated using (status = 'Active');

-- Profile owners can manage their own contact details; only admins can manage every profile.
create policy "Profile owner reads own profile" on public.profiles
for select to authenticated using (id = (select auth.uid()));
create policy "Profile owner creates own profile" on public.profiles
for insert to authenticated with check (id = (select auth.uid()));
create policy "Profile owner updates own profile" on public.profiles
for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Admins manage profiles" on public.profiles
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Public and signed-in users may submit enquiries, but cannot set review or quote fields.
create policy "Visitors submit campaign enquiries" on public.campaign_requests
for insert to anon
with check (
  client_user_id is null and status = 'Pending' and reviewed_by is null and reviewed_at is null
  and quoted_subtotal_kes is null and quoted_discount_pct is null
  and quoted_vat_kes is null and quoted_total_kes is null and estimated_impressions is null
);
create policy "Clients submit own campaign enquiries" on public.campaign_requests
for insert to authenticated
with check (
  client_user_id = (select auth.uid()) and status = 'Pending' and reviewed_by is null and reviewed_at is null
  and quoted_subtotal_kes is null and quoted_discount_pct is null
  and quoted_vat_kes is null and quoted_total_kes is null and estimated_impressions is null
);
create policy "Clients read own campaign enquiries" on public.campaign_requests
for select to authenticated using (client_user_id = (select auth.uid()));
create policy "Sales and admins manage campaign enquiries" on public.campaign_requests
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','sales'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','sales'));

-- Only staff can publish and manage inventory. Customers can see their own campaigns.
create policy "Operations staff manage screens" on public.screens
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations'));
create policy "Clients read own campaigns" on public.campaigns
for select to authenticated using (client_user_id = (select auth.uid()));
create policy "Campaign staff manage campaigns" on public.campaigns
for all to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','sales','operations'))
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','sales','operations'));

-- Service enquiries are private to their owner and authorised service staff.
create policy "Visitors submit service enquiries" on public.service_requests
for insert to anon
with check (client_user_id is null and status = 'Open' and assigned_to is null);
create policy "Clients submit own service enquiries" on public.service_requests
for insert to authenticated
with check (client_user_id = (select auth.uid()) and status = 'Open' and assigned_to is null);
create policy "Clients read own service enquiries" on public.service_requests
for select to authenticated using (client_user_id = (select auth.uid()));
create policy "Authorised staff read service enquiries" on public.service_requests
for select to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations')
  or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'technician' and assigned_to = (select auth.uid()))
);
create policy "Authorised staff update service enquiries" on public.service_requests
for update to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations')
  or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'technician' and assigned_to = (select auth.uid()))
)
with check (
  (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations')
  or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'technician' and assigned_to = (select auth.uid()))
);

-- Installation records are private to the customer and authorised delivery staff.
-- Admin and operations staff can create installation work orders.
create policy "Operations staff create installation jobs" on public.installation_jobs
for insert to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations'));

create policy "Clients read own installation jobs" on public.installation_jobs
for select to authenticated using (client_user_id = (select auth.uid()));
create policy "Authorised staff read installation jobs" on public.installation_jobs
for select to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations')
  or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'technician' and assigned_to = (select auth.uid()))
);
create policy "Authorised staff update installation jobs" on public.installation_jobs
for update to authenticated
using (
  (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations')
  or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'technician' and assigned_to = (select auth.uid()))
)
with check (
  (select auth.jwt() -> 'app_metadata' ->> 'role') in ('admin','operations')
  or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'technician' and assigned_to = (select auth.uid()))
);

-- Audit history is restricted to administrators.
create policy "Admins read audit history" on public.audit_log
for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy "Admins write audit history" on public.audit_log
for insert to authenticated
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Explicit Data API grants; RLS remains the row-level security boundary.
grant usage on schema public to anon, authenticated;
grant select on public.screens to anon, authenticated;
grant insert, update, delete on public.screens to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.staff_directory to authenticated;
grant select, insert, update on public.campaign_requests to anon, authenticated;
grant select, insert, update on public.campaigns to authenticated;
grant select, insert, update on public.service_requests to anon, authenticated;
grant select, insert, update on public.installation_jobs to authenticated;
grant select, insert on public.audit_log to authenticated;

-- Do not grant public access to customer, campaign, service, installation or audit rows.
