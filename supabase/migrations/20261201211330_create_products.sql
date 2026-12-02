begin;

create table public.products (
  id text primary key,
  name text not null check (char_length(btrim(name)) between 1 and 150),
  description text check (char_length(description) <= 1000),
  image_url text not null check (image_url ~ '^https://' and char_length(image_url) <= 2048),
  external_link text not null check (external_link ~ '^https://' and char_length(external_link) <= 2048),
  score boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_catalog_idx on public.products (created_at desc, id desc);

alter table public.products enable row level security;
revoke all on table public.products from public, anon, authenticated, service_role;
grant select (id, name, description, image_url, external_link, created_at)
  on table public.products to service_role;
grant insert (id, name, description, image_url, external_link)
  on table public.products to service_role;

commit;
