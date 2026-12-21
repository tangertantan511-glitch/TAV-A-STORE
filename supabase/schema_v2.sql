-- Run AFTER schema.sql.
create table reviews(id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, rating int not null check (rating between 1 and 5), author text not null, body text not null, approved bool not null default false, created_at timestamptz default now());
alter table reviews enable row level security;
create policy rev_read on reviews for select using (approved or is_admin());
create policy rev_insert on reviews for insert with check (approved=false and length(body)<=1000 and length(author)<=80);
create policy rev_upd on reviews for update using (is_admin()) with check (is_admin());
create policy rev_del on reviews for delete using (is_admin());

insert into storage.buckets(id,name,public) values('products','products',true) on conflict do nothing;
create policy "products read" on storage.objects for select using (bucket_id='products');
create policy "products ins" on storage.objects for insert with check (bucket_id='products' and is_admin());
create policy "products upd" on storage.objects for update using (bucket_id='products' and is_admin());
create policy "products del" on storage.objects for delete using (bucket_id='products' and is_admin());
create policy admin_del_subs on subscribers for delete using (is_admin());

-- Cancelling an order puts its stock back.
create function restock_on_cancel() returns trigger language plpgsql security definer as $$
begin
 if new.status='cancelled' and old.status<>'cancelled' then
  update variants v set stock=v.stock+oi.qty from order_items oi where oi.order_id=new.id and oi.variant_id=v.id;
 end if; return new;
end $$;
create trigger trg_restock after update of status on orders for each row execute function restock_on_cancel();

-- place_order v2: returns totals as jsonb; p.dry_run=true only quotes (no insert, no stock change).
drop function place_order(jsonb);
create function place_order(p jsonb) returns jsonb language plpgsql security definer as $$
declare it jsonb; v variants%rowtype; pr products%rowtype; sub numeric:=0; disc numeric:=0; fee numeric; z delivery_zones%rowtype; dc discount_codes%rowtype; oid uuid; num text; tot numeric;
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
 tot := sub-disc+fee;
 if coalesce(p->>'dry_run','')='true' then return jsonb_build_object('subtotal',sub,'discount',disc,'delivery',fee,'total',tot,'code_ok',dc.code is not null); end if;
 num := 'TV-'||to_char(now(),'YYMMDD')||'-'||lpad(nextval('order_seq')::text,4,'0');
 insert into orders(number,customer_name,phone,email,city,address,notes,payment_method,subtotal,discount,delivery,total,discount_code,locale)
 values(num,p->>'name',p->>'phone',nullif(p->>'email',''),p->>'city',p->>'address',p->>'notes','cod',sub,disc,fee,tot,dc.code,p->>'locale') returning id into oid;
 for it in select * from jsonb_array_elements(p->'items') loop
  select * into v from variants where id=(it->>'variant_id')::uuid; select * into pr from products where id=v.product_id;
  insert into order_items(order_id,variant_id,product_name,volume_ml,unit_price,qty) values(oid,v.id,pr.name_fr,v.volume_ml,v.price_mad,(it->>'qty')::int);
  update variants set stock=stock-(it->>'qty')::int where id=v.id;
 end loop;
 return jsonb_build_object('number',num,'subtotal',sub,'discount',disc,'delivery',fee,'total',tot);
end $$;
revoke all on function place_order(jsonb) from public, anon, authenticated;
