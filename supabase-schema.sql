-- Run this in your Supabase SQL editor to set up the database

-- Users table (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  phone text,
  created_at timestamptz default now()
);

-- Currency transactions log
create table public.currency_transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  from_currency text not null,
  to_currency text not null,
  amount numeric(15,2) not null,
  converted_amount numeric(15,2) not null,
  exchange_rate numeric(15,6) not null,
  fee_usd numeric(15,2) not null,
  fee_rate numeric(5,4) not null,
  created_at timestamptz default now()
);

-- Saved investment quotes
create table public.investment_quotes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  plan_id integer not null check (plan_id in (1,2,3)),
  plan_name text not null,
  lump_sum numeric(15,2) not null default 0,
  monthly_contribution numeric(15,2) not null,
  result_1yr_min numeric(15,2),
  result_1yr_max numeric(15,2),
  result_5yr_min numeric(15,2),
  result_5yr_max numeric(15,2),
  result_10yr_min numeric(15,2),
  result_10yr_max numeric(15,2),
  recommended_plan integer,
  created_at timestamptz default now()
);

-- Error log table (for graceful failure logging)
create table public.error_logs (
  id uuid default gen_random_uuid() primary key,
  error_type text not null,
  error_message text not null,
  stack_trace text,
  user_id uuid,
  context jsonb,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.currency_transactions enable row level security;
alter table public.investment_quotes enable row level security;

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can view own transactions" on public.currency_transactions for select using (auth.uid() = user_id);
create policy "Users can insert own transactions" on public.currency_transactions for insert with check (auth.uid() = user_id);
create policy "Users can view own quotes" on public.investment_quotes for select using (auth.uid() = user_id);
create policy "Users can insert own quotes" on public.investment_quotes for insert with check (auth.uid() = user_id);
create policy "Users can delete own quotes" on public.investment_quotes for delete using (auth.uid() = user_id);
