-- QR Studio Schema (safe to re-run)

-- Drop existing policies if they exist
drop policy if exists "Users can view own QR codes" on qr_codes;
drop policy if exists "Users can create own QR codes" on qr_codes;
drop policy if exists "Users can update own QR codes" on qr_codes;
drop policy if exists "Users can delete own QR codes" on qr_codes;
drop policy if exists "Users can view scans of own QR codes" on qr_scans;

-- QR codes table
create table if not exists qr_codes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  content text not null,
  destination_url text,
  size integer default 300,
  foreground_color text default '#000000',
  background_color text default '#FFFFFF',
  logo_url text,
  error_correction text default 'M' check (error_correction in ('L', 'M', 'Q', 'H')),
  scan_count integer default 0,
  last_scanned_at timestamp with time zone,
  tags text[] default array[]::text[],
  notes text,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- QR scans tracking table
create table if not exists qr_scans (
  id uuid default gen_random_uuid() primary key,
  qr_code_id uuid references qr_codes on delete cascade not null,
  scanned_at timestamp with time zone default now(),
  ip_address inet,
  user_agent text,
  country text,
  city text,
  device_type text,
  browser text,
  referrer text
);

-- Enable RLS
alter table qr_codes enable row level security;
alter table qr_scans enable row level security;

-- Policies
create policy "Users can view own QR codes" on qr_codes for select using (auth.uid() = user_id);
create policy "Users can create own QR codes" on qr_codes for insert with check (auth.uid() = user_id);
create policy "Users can update own QR codes" on qr_codes for update using (auth.uid() = user_id);
create policy "Users can delete own QR codes" on qr_codes for delete using (auth.uid() = user_id);
create policy "Users can view scans of own QR codes" on qr_scans for select using (exists (select 1 from qr_codes where qr_codes.id = qr_scans.qr_code_id and qr_codes.user_id = auth.uid()));

-- Indexes
create index if not exists qr_codes_user_id_idx on qr_codes(user_id);
create index if not exists qr_codes_created_at_idx on qr_codes(created_at desc);
create index if not exists qr_scans_qr_code_id_idx on qr_scans(qr_code_id);
create index if not exists qr_scans_scanned_at_idx on qr_scans(scanned_at desc);

-- Functions & Triggers
create or replace function increment_qr_scan_count() returns trigger as $$
begin
  update qr_codes set scan_count = scan_count + 1, last_scanned_at = now() where id = NEW.qr_code_id;
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists increment_scan_count_trigger on qr_scans;
create trigger increment_scan_count_trigger after insert on qr_scans for each row execute function increment_qr_scan_count();

create or replace function update_updated_at_column() returns trigger as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists update_qr_codes_updated_at on qr_codes;
create trigger update_qr_codes_updated_at before update on qr_codes for each row execute function update_updated_at_column();
