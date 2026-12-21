-- TAVÉA schema. Run in the Supabase SQL editor.
create table products(
 id uuid primary key default gen_random_uuid(), slug text unique not null,
 name_fr text not null, name_ar text, description_fr text, description_ar text,
 gender text check (gender in ('men','women','unisex')) not null,
 family text, concentration text,
 notes_top text[] default '{}', notes_heart text[] default '{}', notes_base text[] default '{}',
 collection text, featured bool default false, best_seller bool default false, is_new bool default false,
 is_demo bool not null default true, active bool not null default true, created_at timestamptz default now());
create table variants(
 id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade,
 volume_ml int not null, price_mad numeric(10,2) not null check (price_mad>=0),
 compare_at_mad numeric(10,2), stock int not null default 0 check (stock>=0), sku text unique);
create table product_images(id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, url text not null, position int default 0);
create table delivery_zones(city text primary key, fee_mad numeric(10,2) not null, free_over_mad numeric(10,2));
create table discount_codes(code text primary key, percent int not null check (percent between 1 and 90), active bool default true, expires_at timestamptz, min_subtotal numeric(10,2) default 0);
create table settings(key text primary key, value jsonb not null);
create table subscribers(email text primary key, created_at timestamptz default now());
create table profiles(id uuid primary key references auth.users on delete cascade, is_admin bool not null default false);
create sequence order_seq;
create table orders(
 id uuid primary key default gen_random_uuid(), number text unique not null,
 customer_name text not null, phone text not null, email text, city text not null, address text not null, notes text,
 payment_method text not null default 'cod', status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
 subtotal numeric(10,2) not null, discount numeric(10,2) not null default 0, delivery numeric(10,2) not null, total numeric(10,2) not null,
 discount_code text, locale text, created_at timestamptz default now());
create table order_items(id uuid primary key default gen_random_uuid(), order_id uuid references orders on delete cascade, variant_id uuid references variants,
 product_name text not null, volume_ml int not null, unit_price numeric(10,2) not null, qty int not null check (qty>0));

create function is_admin() returns bool language sql stable security definer as $$ select coalesce((select is_admin from profiles where id=auth.uid()),false) $$;

-- Atomic order placement: prices, stock, discount and delivery are all computed here, never trusted from the browser.
create function place_order(p jsonb) returns text language plpgsql security definer as $$
declare it jsonb; v variants%rowtype; pr products%rowtype; sub numeric:=0; disc numeric:=0; fee numeric; z delivery_zones%rowtype; dc discount_codes%rowtype; oid uuid; num text;
begin
 select * into z from delivery_zones where city=p->>'city'; if not found then raise exception 'unknown_city'; end if;
 for it in select * from jsonb_array_elements(p->'items') loop
  select * into v from variants where id=(it->>'variant_id')::uuid for update;
  if not found or v.stock < (it->>'qty')::int then raise exception 'out_of_stock'; end if;
  sub := sub + v.price_mad*(it->>'qty')::int;
 end loop;
 if coalesce(p->>'code','')<>'' then
  select * into dc from discount_codes where code=upper(p->>'code') and active and (expires_at is null or expires_at>now()) and sub>=min_subtotal;
  if found then disc := round(sub*dc.percent/100.0,2); end if;
 end if;
 fee := case when z.free_over_mad is not null and sub-disc>=z.free_over_mad then 0 else z.fee_mad end;
 num := 'TV-'||to_char(now(),'YYMMDD')||'-'||lpad(nextval('order_seq')::text,4,'0');
 insert into orders(number,customer_name,phone,email,city,address,notes,payment_method,subtotal,discount,delivery,total,discount_code,locale)
 values(num,p->>'name',p->>'phone',nullif(p->>'email',''),p->>'city',p->>'address',p->>'notes','cod',sub,disc,fee,sub-disc+fee,dc.code,p->>'locale') returning id into oid;
 for it in select * from jsonb_array_elements(p->'items') loop
  select * into v from variants where id=(it->>'variant_id')::uuid; select * into pr from products where id=v.product_id;
  insert into order_items(order_id,variant_id,product_name,volume_ml,unit_price,qty) values(oid,v.id,pr.name_fr,v.volume_ml,v.price_mad,(it->>'qty')::int);
  update variants set stock=stock-(it->>'qty')::int where id=v.id;
 end loop;
 return num;
end $$;
revoke all on function place_order(jsonb) from public, anon, authenticated; -- only the server (service role) may call it

alter table products enable row level security; alter table variants enable row level security; alter table product_images enable row level security;
alter table delivery_zones enable row level security; alter table discount_codes enable row level security; alter table settings enable row level security;
alter table subscribers enable row level security; alter table profiles enable row level security; alter table orders enable row level security; alter table order_items enable row level security;
create policy pub_products on products for select using (active); create policy pub_variants on variants for select using (true);
create policy pub_images on product_images for select using (true); create policy pub_zones on delivery_zones for select using (true);
create policy pub_settings on settings for select using (true);
create policy sub_insert on subscribers for insert with check (true);
create policy me_profile on profiles for select using (id=auth.uid());
create policy admin_all_products on products for all using (is_admin()) with check (is_admin());
create policy admin_all_variants on variants for all using (is_admin()) with check (is_admin());
create policy admin_all_images on product_images for all using (is_admin()) with check (is_admin());
create policy admin_all_zones on delivery_zones for all using (is_admin()) with check (is_admin());
create policy admin_all_codes on discount_codes for all using (is_admin()) with check (is_admin());
create policy admin_all_settings on settings for all using (is_admin()) with check (is_admin());
create policy admin_subs on subscribers for select using (is_admin());
create policy admin_orders on orders for all using (is_admin()) with check (is_admin());
create policy admin_items on order_items for all using (is_admin()) with check (is_admin());
-- Storage: create a public bucket "products"; allow writes only where is_admin().
insert into delivery_zones values ('Tanger',20,null),('Tétouan',30,null),('Casablanca',35,null),('Rabat',35,null),('Marrakech',40,null);  -- EXAMPLE fees: replace with your real ones
insert into settings values ('announcement','{"fr":"[Message d''annonce]","ar":"[نص الإعلان]"}');
