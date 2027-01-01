-- Yashora Perfumes — Complete Supabase Schema (idempotent / safe to re-run)

-- 1. Tables
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.products (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.product_activity (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bills (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

-- 2. Enable Row Level Security
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.product_activity enable row level security;
alter table public.bills enable row level security;
alter table public.enquiries enable row level security;

-- 3. Table Grants
grant usage on schema public to anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.products, public.site_settings to anon, authenticated;
grant select on public.product_activity, public.bills to authenticated;
grant insert, update, delete on public.products, public.site_settings, public.bills to authenticated;
grant insert on public.product_activity to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant insert on public.enquiries to anon, authenticated;

-- 4. Table Policies
drop policy if exists "Read own admin membership" on public.admin_users;
create policy "Read own admin membership" on public.admin_users
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Read catalogue" on public.products;
create policy "Read catalogue" on public.products
  for select using (true);

drop policy if exists "Read homepage" on public.site_settings;
create policy "Read homepage" on public.site_settings
  for select using (true);

drop policy if exists "Admin manages products" on public.products;
create policy "Admin manages products" on public.products
  for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admin manages site_settings" on public.site_settings;
create policy "Admin manages site_settings" on public.site_settings
  for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admin reads bills" on public.bills;
drop policy if exists "Admin manages bills" on public.bills;
create policy "Admin manages bills" on public.bills
  for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admin reads activity" on public.product_activity;
create policy "Admin reads activity" on public.product_activity
  for select to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Record product activity" on public.product_activity;
create policy "Record product activity" on public.product_activity
  for insert to anon, authenticated
  with check (
    product_activity.data->>'kind' in ('view', 'click')
    and exists (select 1 from public.products p where p.id = product_activity.data->>'productId')
  );

drop policy if exists "Submit product enquiry" on public.enquiries;
create policy "Submit product enquiry" on public.enquiries
  for insert to anon, authenticated
  with check (
    length(trim(coalesce(enquiries.data->>'customerName', ''))) > 0
    and length(trim(coalesce(enquiries.data->>'phone', ''))) >= 8
    and coalesce(enquiries.data->>'status', 'New') = 'New'
    and exists (select 1 from public.products p where p.id = enquiries.data->>'productId')
  );

drop policy if exists "Admin manages enquiries" on public.enquiries;
create policy "Admin manages enquiries" on public.enquiries
  for all to authenticated
  using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- 5. Storage Bucket & Policies
insert into storage.buckets (id, name, public)
values ('catalogue-images', 'catalogue-images', true)
on conflict (id) do nothing;

drop policy if exists "Public reads catalogue images" on storage.objects;
create policy "Public reads catalogue images" on storage.objects
  for select
  using (bucket_id = 'catalogue-images');

drop policy if exists "Admin uploads catalogue images" on storage.objects;
create policy "Admin uploads catalogue images" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'catalogue-images'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admin updates catalogue images" on storage.objects;
create policy "Admin updates catalogue images" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'catalogue-images'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  )
  with check (
    bucket_id = 'catalogue-images'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

drop policy if exists "Admin deletes catalogue images" on storage.objects;
create policy "Admin deletes catalogue images" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'catalogue-images'
    and exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

-- 6. Initial Sample Products & Site Settings
insert into public.products (id, data) values
  ('YP-001', '{"id":"YP-001","name":"Royal Oud","family":"Oud","tone":"amber","price":1499,"top":"Bergamot, Saffron","middle":"Rose, Oud","base":"Sandalwood, Amber","featured":true,"bestseller":true,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive oud fragrance with a beautifully layered finish."}'::jsonb),
  ('YP-002', '{"id":"YP-002","name":"Velvet Rose","family":"Floral","tone":"rose","price":1299,"top":"Pink Pepper, Pear","middle":"Rose, Jasmine","base":"White Musk, Vanilla","featured":true,"bestseller":true,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive floral fragrance with a beautifully layered finish."}'::jsonb),
  ('YP-003', '{"id":"YP-003","name":"Golden Santal","family":"Woody","tone":"gold","price":1599,"top":"Cardamom, Citrus","middle":"Sandalwood, Iris","base":"Cedar, Tonka","featured":true,"bestseller":true,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive woody fragrance with a beautifully layered finish."}'::jsonb),
  ('YP-004', '{"id":"YP-004","name":"Citrus Veil","family":"Citrus","tone":"citrus","price":1199,"top":"Lemon, Mandarin","middle":"Neroli, Tea","base":"Musk, Cedar","featured":false,"bestseller":false,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive citrus fragrance with a beautifully layered finish."}'::jsonb)
on conflict (id) do nothing;

insert into public.site_settings (id, data) values
  ('main', '{"announcement":"Welcome to Yashora Perfumes · Luxury in Every Spray","showAnnouncement":true,"announcementMotion":false,"offer":{"enabled":false,"title":"A special offer awaits","text":"Explore our latest fragrance offers.","image":"","preset":"Gold Classic","action":"Explore collection","productId":""},"business":"Yashora Perfumes","address":"","gst":""}'::jsonb)
on conflict (id) do nothing;

-- 7. Link Admin User (succeeds now if business@yashora.com already exists in Authentication -> Users)
insert into public.admin_users (user_id)
select id from auth.users where lower(email) = 'business@yashora.com'
on conflict (user_id) do nothing;

-- 8. Enable Realtime live alerts for customer enquiries (safe to re-run)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'enquiries'
  ) then
    alter publication supabase_realtime add table public.enquiries;
  end if;
end $$;
