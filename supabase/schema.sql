-- Yashora catalogue tables and application access rules.
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.products (id text primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.site_settings (id text primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.product_activity (id text primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.bills (id text primary key, data jsonb not null, created_at timestamptz not null default now());
alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.product_activity enable row level security;
alter table public.bills enable row level security;
grant select on public.admin_users to authenticated;
grant select on public.products, public.site_settings, public.product_activity, public.bills to anon, authenticated;
grant insert, update, delete on public.products, public.site_settings, public.bills to authenticated;
grant insert on public.product_activity to anon, authenticated;
create policy "Read own admin membership" on public.admin_users for select to authenticated using (user_id = auth.uid());
create policy "Read catalogue" on public.products for select using (true);
create policy "Read homepage" on public.site_settings for select using (true);
create policy "Admin manages products" on public.products for all to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid())) with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admin manages site_settings" on public.site_settings for all to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid())) with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admin reads bills" on public.bills for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admin manages bills" on public.bills for all to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid())) with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admin reads activity" on public.product_activity for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Record product activity" on public.product_activity for insert to anon, authenticated with check (
 data->>'kind' in ('view','click') and exists (select 1 from public.products p where p.id = data->>'productId')
);
insert into storage.buckets (id, name, public) values ('catalogue-images','catalogue-images',true) on conflict (id) do nothing;
create policy "Admin uploads catalogue images" on storage.objects for insert to authenticated with check (bucket_id = 'catalogue-images' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admin updates catalogue images" on storage.objects for update to authenticated using (bucket_id = 'catalogue-images' and exists (select 1 from public.admin_users a where a.user_id = auth.uid())) with check (bucket_id = 'catalogue-images' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
create policy "Admin deletes catalogue images" on storage.objects for delete to authenticated using (bucket_id = 'catalogue-images' and exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
insert into public.products (id,data) values ('YP-001', '{"id":"YP-001","name":"Royal Oud","family":"Oud","tone":"amber","price":1499,"top":"Bergamot, Saffron","middle":"Rose, Oud","base":"Sandalwood, Amber","featured":true,"bestseller":true,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive oud fragrance with a beautifully layered finish."}'::jsonb) on conflict (id) do nothing;
insert into public.products (id,data) values ('YP-002', '{"id":"YP-002","name":"Velvet Rose","family":"Floral","tone":"rose","price":1299,"top":"Pink Pepper, Pear","middle":"Rose, Jasmine","base":"White Musk, Vanilla","featured":true,"bestseller":true,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive floral fragrance with a beautifully layered finish."}'::jsonb) on conflict (id) do nothing;
insert into public.products (id,data) values ('YP-003', '{"id":"YP-003","name":"Golden Santal","family":"Woody","tone":"gold","price":1599,"top":"Cardamom, Citrus","middle":"Sandalwood, Iris","base":"Cedar, Tonka","featured":true,"bestseller":true,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive woody fragrance with a beautifully layered finish."}'::jsonb) on conflict (id) do nothing;
insert into public.products (id,data) values ('YP-004', '{"id":"YP-004","name":"Citrus Veil","family":"Citrus","tone":"citrus","price":1199,"top":"Lemon, Mandarin","middle":"Neroli, Tea","base":"Musk, Cedar","featured":false,"bestseller":false,"size":50,"stock":20,"concentration":"Eau de Parfum","status":"Available","image":"","description":"An expressive citrus fragrance with a beautifully layered finish."}'::jsonb) on conflict (id) do nothing;
insert into public.site_settings (id,data) values ('main', '{"announcement":"Welcome to Yashora Perfumes · Luxury in Every Spray","showAnnouncement":true,"offer":{"enabled":false,"title":"A special offer awaits","text":"Explore our latest fragrance offers.","image":"","preset":"Gold Classic","action":"Explore collection","productId":""},"business":"Yashora Perfumes","address":"","gst":""}'::jsonb) on conflict (id) do nothing;

