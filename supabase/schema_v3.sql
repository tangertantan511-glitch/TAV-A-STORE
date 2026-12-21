-- Run AFTER schema.sql and schema_v2.sql.
alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check check (status in ('pending','confirmed','preparing','shipped','delivered','cancelled'));
alter table products
  add column if not exists category text, add column if not exists is_gift_set bool default false,
  add column if not exists longevity text, add column if not exists projection text, add column if not exists intensity text,
  add column if not exists day_night text, add column if not exists seasons text[] default '{}',
  add column if not exists occasions text[] default '{}', add column if not exists fbt text[] default '{}';
create table if not exists categories(slug text primary key, name_fr text not null, name_ar text, position int default 0);
create table if not exists order_requests(client_ref uuid primary key, result jsonb, created_at timestamptz default now());
create table if not exists stock_alerts(id uuid primary key default gen_random_uuid(), variant_id uuid references variants on delete cascade, contact text not null check (length(contact)<=120), created_at timestamptz default now());
alter table categories enable row level security; alter table order_requests enable row level security; alter table stock_alerts enable row level security;
create policy cat_read on categories for select using (true);
create policy cat_admin on categories for all using (is_admin()) with check (is_admin());
create policy alert_ins on stock_alerts for insert with check (true);
create policy alert_admin on stock_alerts for select using (is_admin());
create policy alert_del on stock_alerts for delete using (is_admin());
insert into categories(slug,name_fr,name_ar,position) values ('eau-de-parfum','Eau de parfum','ماء العطر',1),('coffrets','Coffrets cadeaux','أطقم الهدايا',2) on conflict do nothing;
