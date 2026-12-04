-- Users: extends Supabase Auth with a name and an access level
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

-- Products in the store
create table public.products (
  id bigint generated always as identity primary key,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  brand text,
  sport text,
  category text,
  image_url text,
  release_date date,
  created_at timestamptz not null default now()
);

-- Stock per size for each product
create table public.product_sizes (
  id bigint generated always as identity primary key,
  product_id bigint not null references public.products(id) on delete cascade,
  size text not null,
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, size)
);

-- Shopping cart
create table public.cart_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  size text not null,
  quantity integer not null default 1 check (quantity > 0),
  unique (user_id, product_id, size)
);

-- Wishlist
create table public.wishlist_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  unique (user_id, product_id)
);

-- Indexes for the columns customers filter by most
create index idx_products_sport on public.products (sport);
create index idx_products_category on public.products (category);
create index idx_products_brand on public.products (brand);
create index idx_products_price on public.products (price);
create index idx_product_sizes_product on public.product_sizes (product_id);

-- Turn on Row Level Security
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_sizes enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;

-- Catalogue can be browsed by anyone
create policy "Anyone can read products"
  on public.products for select using (true);
create policy "Anyone can read product sizes"
  on public.product_sizes for select using (true);

-- Create a profile row automatically for every new user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();