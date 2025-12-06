-- Toolzspace Database Setup
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/rmijsnnsglhtxcngsgxe/sql

-- ==============================================
-- 1. PROFILES TABLE
-- ==============================================
-- Stores user profile information and Stripe customer ID
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  stripe_customer_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table profiles enable row level security;

-- Policy: Users can read their own profile
create policy "Users can read own profile"
  on profiles for select
  using (auth.uid() = id);

-- Policy: Users can update their own profile
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- ==============================================
-- 2. SUBSCRIPTIONS TABLE
-- ==============================================
-- Tracks user subscriptions to premium studios
create table if not exists subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  studio_id text not null,
  stripe_subscription_id text unique not null,
  status text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  unique(user_id, studio_id)
);

-- Enable Row Level Security
alter table subscriptions enable row level security;

-- Policy: Users can read their own subscriptions
create policy "Users can read own subscriptions"
  on subscriptions for select
  using (auth.uid() = user_id);

-- ==============================================
-- 3. STUDIO_DATA TABLE
-- ==============================================
-- Stores user data for each studio (QR codes, invoices, etc.)
create table if not exists studio_data (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  studio_id text not null,
  data jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table studio_data enable row level security;

-- Policy: Users can CRUD their own studio data
create policy "Users can manage own studio data"
  on studio_data for all
  using (auth.uid() = user_id);

-- Index for faster queries
create index if not exists studio_data_user_studio_idx 
  on studio_data(user_id, studio_id);

-- ==============================================
-- SETUP COMPLETE!
-- ==============================================
-- Your database is now ready for Toolzspace.
-- 
-- Next steps:
-- 1. Test authentication by signing in
-- 2. Set up Stripe for payments (optional for now)
-- 3. Start building studios and tools
