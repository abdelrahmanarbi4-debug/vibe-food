create table admins(user_id uuid primary key references auth.users on delete cascade);
create table docs(path text primary key, data jsonb not null);
create table orders(no text primary key, data jsonb not null check (pg_column_size(data)<20000), created_at timestamptz not null default now());
create function is_admin() returns boolean language sql security definer set search_path=public
  as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
alter table admins enable row level security;
alter table docs enable row level security;
alter table orders enable row level security;
create policy read_docs on docs for select using (true);
create policy admin_docs on docs for all using (is_admin()) with check (is_admin());
create policy place_order on orders for insert with check (data->>'status'='Pending' and data->>'no'=no);
create policy admin_orders on orders for all using (is_admin()) with check (is_admin());
insert into storage.buckets(id,name,public) values('images','images',true);
create policy admin_upload on storage.objects for insert with check (bucket_id='images' and public.is_admin());
