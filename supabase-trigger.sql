-- Create a database trigger to automatically create profiles
-- This is more reliable than doing it in application code

-- First, create a function that will create the profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, created_at, updated_at)
  values (new.id, new.email, now(), now())
  on conflict (id) do update
  set email = excluded.email,
      updated_at = now();
  return new;
end;
$$;

-- Drop the trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create a trigger that runs after a user signs up
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- This trigger will automatically create a profile entry
-- whenever a new user signs up via Supabase Auth
