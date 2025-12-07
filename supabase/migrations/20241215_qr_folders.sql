-- Create folders table for organizing QR codes
create table if not exists qr_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text,
  parent_folder_id uuid references qr_folders(id) on delete cascade,
  color text default '#6366f1',
  icon text,
  qr_count integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Add folder_id to qr_codes table
alter table qr_codes 
add column if not exists folder_id uuid references qr_folders(id) on delete set null;

-- Create indexes
create index if not exists idx_qr_folders_user_id on qr_folders(user_id);
create index if not exists idx_qr_folders_parent_folder_id on qr_folders(parent_folder_id);
create index if not exists idx_qr_codes_folder_id on qr_codes(folder_id);

-- Add comments
comment on table qr_folders is 'Folders for organizing QR codes (supports nested folders)';
comment on column qr_folders.parent_folder_id is 'Parent folder ID for nested folder structure (null = root level)';
comment on column qr_folders.qr_count is 'Cached count of QR codes in this folder (updated via trigger)';
comment on column qr_codes.folder_id is 'Folder this QR code belongs to (null = no folder)';

-- Enable RLS
alter table qr_folders enable row level security;

-- RLS Policies for folders
create policy "Users can view their own folders"
  on qr_folders for select
  using (auth.uid() = user_id);

create policy "Users can create their own folders"
  on qr_folders for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own folders"
  on qr_folders for update
  using (auth.uid() = user_id);

create policy "Users can delete their own folders"
  on qr_folders for delete
  using (auth.uid() = user_id);

-- Function to update folder QR count
create or replace function update_folder_qr_count()
returns trigger as $$
begin
  -- Update old folder count
  if OLD.folder_id is not null then
    update qr_folders
    set qr_count = (
      select count(*) from qr_codes where folder_id = OLD.folder_id
    )
    where id = OLD.folder_id;
  end if;

  -- Update new folder count
  if NEW.folder_id is not null then
    update qr_folders
    set qr_count = (
      select count(*) from qr_codes where folder_id = NEW.folder_id
    )
    where id = NEW.folder_id;
  end if;

  return NEW;
end;
$$ language plpgsql;

-- Trigger to update folder counts when QR codes are moved
create trigger trigger_update_folder_qr_count
after insert or update of folder_id or delete on qr_codes
for each row execute function update_folder_qr_count();

-- Function to update folder updated_at timestamp
create or replace function update_folder_updated_at()
returns trigger as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$ language plpgsql;

-- Trigger to update folder timestamps
create trigger trigger_update_folder_timestamp
before update on qr_folders
for each row execute function update_folder_updated_at();
