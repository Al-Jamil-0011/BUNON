-- =====================================================================
-- BUNON — Supabase database (run once in Supabase → SQL Editor → New query → Run)
-- Safe to run again: every statement is "if not exists" / "or replace".
--
-- Tables
--   site_content   hero, campaign, privileges, sections, filters, settings, story,
--                  footer (contact, social, pages, FAQ), popup settings, notify, palette
--   categories, collections, products, promos, popup_items
--   orders         written only through place_order() so prices are checked server-side
--   admins         who may sign in to the dashboard, with a role (owner / manager / editor)
--   customers      a VIEW built from orders (address book + total spend)
-- Security
--   Public (anon) can READ published content and CALL place_order().
--   Only signed-in admins can write anything or read orders.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- admins & roles ----------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  name       text,
  phone      text,
  avatar_url text,
  role       text not null default 'editor' check (role in ('owner','manager','editor')),
  created_at timestamptz not null default now()
);

create or replace function public.admin_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.admins where user_id = auth.uid()
$$;

create or replace function public.is_admin(roles text[] default array['owner','manager','editor'])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.admin_role() = any(roles), false)
$$;

-- ---------- site content (hero, campaign, priv, sections, filters, settings, story, footer, popup, notify, palette) ----------
create table if not exists public.site_content (
  key        text primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

-- ---------- catalogue ----------
create table if not exists public.categories (
  id         text primary key,                 -- slug, e.g. 'panjabi', 'shirts'
  name_en    text not null,
  name_bn    text not null,
  status     text not null default 'soon' check (status in ('live','soon','hidden')),
  position   int  not null default 0
);

create table if not exists public.collections (
  slug       text primary key,
  name_en    text not null, name_bn text not null,
  kicker_en  text, kicker_bn text,
  desc_en    text, desc_bn text,
  image      jsonb,                            -- { src, alt, position }
  show_home  boolean not null default false,
  auto       boolean not null default false,   -- e.g. new-arrivals
  position   int not null default 0
);

create table if not exists public.products (
  id         text primary key default ('p' || substr(gen_random_uuid()::text,1,8)),
  sku        text unique,
  name_en    text not null default '', name_bn text not null default '',
  short_en   text, short_bn text,
  desc_en    text, desc_bn text,
  price      numeric(10,2) not null default 0 check (price >= 0),
  compare_at numeric(10,2) check (compare_at is null or compare_at >= 0),
  category_id text references public.categories(id) on update cascade,
  collections text[] not null default '{}',
  fabric     text, fit text, badge text,
  colors     text[] not null default '{}',     -- palette ids
  stock      jsonb  not null default '{}'::jsonb, -- { "S": 4, "M": 7, … }  missing key = size not offered
  images     jsonb  not null default '[]'::jsonb, -- [ {src,alt}, … ]  index 0 = main image
  faq        jsonb  not null default '[]'::jsonb, -- [ {q_en,q_bn,a_en,a_bn} ]
  published  boolean not null default false,
  position   int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products add column if not exists slug  text;   -- URL: /product/<slug>
alter table public.products add column if not exists added date default current_date; -- "newest" sort
create unique index if not exists products_slug_key on public.products(slug);
create index if not exists products_category_idx on public.products(category_id);

create table if not exists public.promos (
  id         uuid primary key default gen_random_uuid(),
  type       text not null default 'coupon' check (type in ('coupon','banner','flash')),
  code       text unique,                      -- null for banners
  title_en   text, title_bn text, sub_en text, sub_bn text,
  dtype      text not null default 'percent' check (dtype in ('percent','flat')),
  value      numeric(10,2) not null default 0,
  min_order  numeric(10,2),
  scope      text not null default 'all' check (scope in ('all','category','collection','products')),
  scope_categories  text[] not null default '{}',
  scope_collections text[] not null default '{}',
  scope_products    text[] not null default '{}',
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,
  usage_limit int,
  once_per_customer boolean not null default false,
  active     boolean not null default false,
  show_on_offers boolean not null default true,
  image      jsonb, cta_en text, cta_bn text, href text,
  position   int not null default 0
);

create table if not exists public.popup_items (
  id         uuid primary key default gen_random_uuid(),
  active     boolean not null default false,
  image      jsonb,
  kicker_en text, kicker_bn text, title_en text, title_bn text, body_en text, body_bn text,
  code       text,                             -- optional promo code shown with a Copy button
  cta_en text, cta_bn text, href text,
  starts_at  timestamptz, ends_at timestamptz,
  position   int not null default 0
);

-- ---------- orders ----------
create sequence if not exists public.order_no_seq start 10301;

create table if not exists public.orders (
  id         text primary key default ('BN-' || nextval('public.order_no_seq')),
  created_at timestamptz not null default now(),
  name       text not null,
  phone      text not null,
  email      text,
  district   text not null,
  area       text,
  address    text not null,
  notes      text,
  items      jsonb not null,                   -- [ {pid,name,size,color,qty,price} ] prices copied from products
  promo_code text,
  subtotal   numeric(10,2) not null,
  promo_discount  numeric(10,2) not null default 0,
  bundle_discount numeric(10,2) not null default 0,
  delivery_method text not null default 'standard' check (delivery_method in ('standard','express')),
  zone       text not null check (zone in ('inside','outside')),
  delivery_fee numeric(10,2) not null default 0,
  total      numeric(10,2) not null,
  payment    text not null default 'cod',
  status     text not null default 'new' check (status in ('new','confirmed','shipped','completed','cancelled')),
  history    jsonb not null default '[]'::jsonb  -- [ {s, t, by} ]
);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_phone_idx on public.orders(phone);
create index if not exists orders_status_idx on public.orders(status);

-- Address book + lifetime value, built from orders (admins only, via RLS on orders)
create or replace view public.customers with (security_invoker = true) as
select phone,
       (array_agg(name order by created_at desc))[1]     as name,
       (array_agg(email order by created_at desc) filter (where email is not null and email <> ''))[1] as email,
       (array_agg(district order by created_at desc))[1] as district,
       count(*)                                          as orders,
       coalesce(sum(total) filter (where status <> 'cancelled'),0) as total_spend,
       min(created_at) as first_order,
       max(created_at) as last_order,
       jsonb_agg(distinct jsonb_build_object('address',address,'area',area,'district',district)) as addresses
from public.orders group by phone;

-- ---------- updated_at trigger ----------
create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch();
drop trigger if exists content_touch on public.site_content;
create trigger content_touch before update on public.site_content for each row execute function public.touch();

-- ---------- place_order: the ONLY way the storefront creates orders ----------
-- Re-prices every line from the products table, checks stock, applies the promo / bundle /
-- delivery rules stored in site_content, decrements stock, and returns the new order id + total.
create or replace function public.place_order(payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  it jsonb; p record; lines jsonb := '[]'::jsonb;
  sub numeric := 0; qty_total int := 0; eligible_sub numeric := 0;
  pr record; promo_d numeric := 0; bundle_d numeric := 0; fee numeric := 0;
  st jsonb := coalesce((select data from site_content where key='settings'),'{}');
  bundle jsonb := coalesce((select data->'bundle' from site_content where key='priv'),'{}');
  zone text := case when lower(coalesce(payload->>'district','')) = 'dhaka' then 'inside' else 'outside' end;
  method text := coalesce(payload->>'method','standard');
  v_phone text := regexp_replace(regexp_replace(coalesce(payload->>'phone',''), '\D', '', 'g'), '^88', '');
  v_code text := upper(trim(coalesce(payload->>'promo','')));
  q int; sz text; new_id text; tot numeric;
begin
  -- 1) validate the customer
  if length(trim(coalesce(payload->>'name',''))) < 2 or v_phone !~ '^01[3-9][0-9]{8}$'
     or length(trim(coalesce(payload->>'address',''))) < 4 or coalesce(payload->>'district','') = '' then
    raise exception 'invalid_customer';
  end if;
  if jsonb_array_length(coalesce(payload->'items','[]')) = 0 then raise exception 'empty_cart'; end if;
  if jsonb_array_length(payload->'items') > 30 then raise exception 'too_many_items'; end if;
  -- simple spam guard: at most 5 orders per phone number per hour
  if (select count(*) from orders o where o.phone = v_phone and o.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'too_many_orders';
  end if;

  -- 2) re-price every line from the database and take the stock
  for it in select * from jsonb_array_elements(payload->'items') loop
    q  := greatest(1, least(10, coalesce((it->>'qty')::int,1)));
    sz := it->>'size';
    select * into p from products where id = it->>'pid' and published for update;
    if not found then raise exception 'product_unavailable:%', it->>'pid'; end if;
    if coalesce((p.stock->>sz)::int,0) < q then raise exception 'out_of_stock:%:%', p.id, sz; end if;
    update products set stock = jsonb_set(stock, array[sz], to_jsonb((stock->>sz)::int - q)) where id = p.id;
    lines := lines || jsonb_build_object('pid',p.id,'name',p.name_en,'name_bn',p.name_bn,'size',sz,'color',left(coalesce(it->>'color',''),40),'qty',q,'price',p.price);
    sub := sub + p.price*q; qty_total := qty_total + q;
  end loop;

  -- 3) bundle privilege (e.g. any 2 pieces → 10%) — same rule as the bag on the website
  if coalesce((bundle->>'on')::boolean,true) and qty_total >= coalesce((bundle->>'minQty')::int,2) then
    bundle_d := round(sub*coalesce((bundle->>'pct')::numeric,10)/100);
  end if;

  -- 4) promo code: active, in date window, min order, usage limit, once per customer, scope
  if v_code <> '' then
    select * into pr from promos x where x.code = v_code and x.active and x.type <> 'banner'
      and x.starts_at <= now() and (x.ends_at is null or x.ends_at > now());
    if found and sub >= coalesce(pr.min_order,0)
       and (pr.usage_limit is null or (select count(*) from orders o where o.promo_code = pr.code and o.status <> 'cancelled') < pr.usage_limit)
       and (not pr.once_per_customer or not exists(select 1 from orders o where o.promo_code = pr.code and o.phone = v_phone and o.status <> 'cancelled')) then
      select coalesce(sum((l->>'price')::numeric*(l->>'qty')::int),0) into eligible_sub
        from jsonb_array_elements(lines) l join products x on x.id = l->>'pid'
       where pr.scope = 'all'
          or (pr.scope = 'category'   and x.category_id = any(pr.scope_categories))
          or (pr.scope = 'collection' and x.collections && pr.scope_collections)
          or (pr.scope = 'products'   and x.id = any(pr.scope_products));
      if eligible_sub > 0 then
        promo_d := case when pr.dtype='percent' then round(eligible_sub*pr.value/100) else least(eligible_sub, pr.value) end;
        promo_d := least(promo_d, greatest(0, sub - bundle_d));
      end if;
    end if;
  end if;

  -- 5) delivery fee
  if method = 'express' and coalesce((st->>'expressOn')::boolean,true) then fee := coalesce((st->>'express')::numeric,200);
  else method := 'standard'; fee := case when zone='inside' then coalesce((st->>'inside')::numeric,80) else coalesce((st->>'outside')::numeric,150) end;
    if coalesce((st->>'freeOn')::boolean,true) and sub >= coalesce((st->>'free')::numeric,5000) then fee := 0; end if;
  end if;

  tot := greatest(0, sub - promo_d - bundle_d + fee);
  insert into orders(name,phone,email,district,area,address,notes,items,promo_code,subtotal,promo_discount,bundle_discount,
                     delivery_method,zone,delivery_fee,total,history)
  values (left(trim(payload->>'name'),120), v_phone, nullif(left(trim(coalesce(payload->>'email','')),160),''), payload->>'district',
          left(payload->>'area',120), left(trim(payload->>'address'),500), nullif(left(trim(coalesce(payload->>'notes','')),500),''), lines,
          case when promo_d>0 then v_code end, sub, promo_d, bundle_d, method, zone, fee, tot,
          jsonb_build_array(jsonb_build_object('s','new','t',now())))
  returning id into new_id;
  return jsonb_build_object('id',new_id,'total',tot,'delivery_fee',fee,'discount',promo_d+bundle_d);
end $$;
revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;

-- ---------- Row Level Security ----------
alter table public.admins       enable row level security;
alter table public.site_content enable row level security;
alter table public.categories   enable row level security;
alter table public.collections  enable row level security;
alter table public.products     enable row level security;
alter table public.promos       enable row level security;
alter table public.popup_items  enable row level security;
alter table public.orders       enable row level security;

-- public reads (storefront)
drop policy if exists "public read content"     on public.site_content;
create policy "public read content"     on public.site_content for select using (key <> 'notify' or public.is_admin());
drop policy if exists "public read categories"  on public.categories;
create policy "public read categories"  on public.categories  for select using (status <> 'hidden' or public.is_admin());
drop policy if exists "public read collections" on public.collections;
create policy "public read collections" on public.collections for select using (true);
drop policy if exists "public read products"    on public.products;
create policy "public read products"    on public.products    for select using (published or public.is_admin());
drop policy if exists "public read promos"      on public.promos;
create policy "public read promos"      on public.promos      for select using ((active and (ends_at is null or ends_at > now())) or public.is_admin());
drop policy if exists "public read popup"       on public.popup_items;
create policy "public read popup"       on public.popup_items for select using (active or public.is_admin());

-- admin writes: content & catalogue — owner + editor; stock edits also allowed for manager
drop policy if exists "editors write content"     on public.site_content;
create policy "editors write content"     on public.site_content for all using (public.is_admin(array['owner','editor'])) with check (public.is_admin(array['owner','editor']));
drop policy if exists "editors write categories"  on public.categories;
create policy "editors write categories"  on public.categories  for all using (public.is_admin(array['owner','editor'])) with check (public.is_admin(array['owner','editor']));
drop policy if exists "editors write collections" on public.collections;
create policy "editors write collections" on public.collections for all using (public.is_admin(array['owner','editor'])) with check (public.is_admin(array['owner','editor']));
drop policy if exists "staff write products"      on public.products;
create policy "staff write products"      on public.products    for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "editors write promos"      on public.promos;
create policy "editors write promos"      on public.promos      for all using (public.is_admin(array['owner','editor'])) with check (public.is_admin(array['owner','editor']));
drop policy if exists "editors write popup"       on public.popup_items;
create policy "editors write popup"       on public.popup_items for all using (public.is_admin(array['owner','editor'])) with check (public.is_admin(array['owner','editor']));

-- orders: owner + manager read and update status; nobody inserts directly (place_order does)
drop policy if exists "managers read orders"   on public.orders;
create policy "managers read orders"   on public.orders for select using (public.is_admin(array['owner','manager']));
drop policy if exists "managers update orders" on public.orders;
create policy "managers update orders" on public.orders for update using (public.is_admin(array['owner','manager'])) with check (public.is_admin(array['owner','manager']));

-- admins table: everyone sees their own row; owner manages the team
drop policy if exists "self read admin"  on public.admins;
create policy "self read admin"  on public.admins for select using (user_id = auth.uid() or public.is_admin(array['owner']));
drop policy if exists "self update admin" on public.admins;
create policy "self update admin" on public.admins for update using (user_id = auth.uid()) with check (user_id = auth.uid() and role = public.admin_role());
drop policy if exists "owner manage admins" on public.admins;
create policy "owner manage admins" on public.admins for all using (public.is_admin(array['owner'])) with check (public.is_admin(array['owner']));

-- ---------- Storage: public "media" bucket for product / hero / story images & videos ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('media','media', true, 52428800)  -- 50 MB (hero videos)
on conflict (id) do nothing;

drop policy if exists "public read media"  on storage.objects;
create policy "public read media"  on storage.objects for select using (bucket_id = 'media');
drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins change media" on storage.objects;
create policy "admins change media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin(array['owner','editor']));


-- ---------- Team: owner adds an existing Auth user as admin by email ----------
-- (First invite the person from Supabase → Authentication → Users → "Invite user".)
create or replace function public.add_admin(p_email text, p_role text)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_admin(array['owner']) then raise exception 'only_owner'; end if;
  if p_role not in ('manager','editor') then raise exception 'bad_role'; end if;
  select id into uid from auth.users where lower(email) = lower(p_email);
  if uid is null then raise exception 'user_not_found'; end if;
  insert into public.admins(user_id,email,name,role) values (uid, p_email, split_part(p_email,'@',1), p_role)
  on conflict (user_id) do update set role = excluded.role;
end $$;
revoke all on function public.add_admin(text,text) from public;
grant execute on function public.add_admin(text,text) to authenticated;

-- ---------- Realtime: new orders appear in the dashboard instantly ----------
do $$ begin
  alter publication supabase_realtime add table public.orders;
exception when others then null; end $$;

-- ---------- Grants (Supabase usually sets these; repeated here so nothing is missing) ----------
grant usage on schema public to anon, authenticated;
grant select on public.site_content, public.categories, public.collections, public.products, public.promos, public.popup_items to anon, authenticated;
grant insert, update, delete on public.site_content, public.categories, public.collections, public.products, public.promos, public.popup_items to authenticated;
grant select, update on public.orders to authenticated;
grant select, insert, update, delete on public.admins to authenticated;
grant select on public.customers to authenticated;
grant usage, select on sequence public.order_no_seq to authenticated;

-- =====================================================================
-- FIRST OWNER (do this once, after creating your login):
--   1) Supabase → Authentication → Users → "Add user" → "Create new user"
--      (your email + a strong password, tick "Auto Confirm User")
--   2) Run the line below with YOUR email (a separate query is fine):
--
-- insert into public.admins(user_id,email,name,role)
-- select id, email, 'Owner', 'owner' from auth.users where email = 'YOUR-EMAIL@example.com'
-- on conflict (user_id) do update set role = 'owner';
-- =====================================================================
