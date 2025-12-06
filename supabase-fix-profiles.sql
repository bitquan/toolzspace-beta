-- Add INSERT policy for profiles table
-- Run this in Supabase SQL Editor

-- Drop existing policies if they exist
drop policy if exists "Users can insert own profile" on profiles;

-- Allow users to insert their own profile on first sign up
create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- Also add service role bypass for server operations
-- This allows the callback to create profiles using service role key
alter table profiles enable row level security;
