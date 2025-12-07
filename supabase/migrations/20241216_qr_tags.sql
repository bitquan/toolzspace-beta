-- The tags column already exists in qr_codes table as text[]
-- This migration adds supporting tables and functionality for the tags system

-- Create tags table for tag definitions with colors
create table if not exists qr_tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  color text default '#6366f1',
  description text,
  usage_count integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(user_id, name)
);

-- Create indexes
create index if not exists idx_qr_tags_user_id on qr_tags(user_id);
create index if not exists idx_qr_tags_name on qr_tags(name);

-- Add comments
comment on table qr_tags is 'User-defined tags with colors for organizing QR codes';
comment on column qr_tags.usage_count is 'Cached count of QR codes using this tag (updated via trigger)';

-- Enable RLS
alter table qr_tags enable row level security;

-- RLS Policies for tags
create policy "Users can view their own tags"
  on qr_tags for select
  using (auth.uid() = user_id);

create policy "Users can create their own tags"
  on qr_tags for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own tags"
  on qr_tags for update
  using (auth.uid() = user_id);

create policy "Users can delete their own tags"
  on qr_tags for delete
  using (auth.uid() = user_id);

-- Function to update tag usage counts
create or replace function update_tag_usage_counts()
returns trigger as $$
declare
  tag_name text;
  old_tags text[];
  new_tags text[];
begin
  -- Handle DELETE
  if TG_OP = 'DELETE' then
    old_tags := OLD.tags;
    if old_tags is not null then
      foreach tag_name in array old_tags loop
        update qr_tags
        set usage_count = (
          select count(*) from qr_codes 
          where user_id = OLD.user_id and tags @> array[tag_name]::text[]
        )
        where user_id = OLD.user_id and name = tag_name;
      end loop;
    end if;
    return OLD;
  end if;

  -- Handle INSERT
  if TG_OP = 'INSERT' then
    new_tags := NEW.tags;
    if new_tags is not null then
      foreach tag_name in array new_tags loop
        -- Create tag if it doesn't exist
        insert into qr_tags (user_id, name)
        values (NEW.user_id, tag_name)
        on conflict (user_id, name) do nothing;
        
        -- Update usage count
        update qr_tags
        set usage_count = (
          select count(*) from qr_codes 
          where user_id = NEW.user_id and tags @> array[tag_name]::text[]
        )
        where user_id = NEW.user_id and name = tag_name;
      end loop;
    end if;
    return NEW;
  end if;

  -- Handle UPDATE
  if TG_OP = 'UPDATE' then
    old_tags := coalesce(OLD.tags, array[]::text[]);
    new_tags := coalesce(NEW.tags, array[]::text[]);
    
    -- Update counts for removed tags
    foreach tag_name in array old_tags loop
      if not (tag_name = any(new_tags)) then
        update qr_tags
        set usage_count = (
          select count(*) from qr_codes 
          where user_id = NEW.user_id and tags @> array[tag_name]::text[]
        )
        where user_id = NEW.user_id and name = tag_name;
      end if;
    end loop;
    
    -- Update counts for new tags
    foreach tag_name in array new_tags loop
      if not (tag_name = any(old_tags)) then
        -- Create tag if it doesn't exist
        insert into qr_tags (user_id, name)
        values (NEW.user_id, tag_name)
        on conflict (user_id, name) do nothing;
        
        -- Update usage count
        update qr_tags
        set usage_count = (
          select count(*) from qr_codes 
          where user_id = NEW.user_id and tags @> array[tag_name]::text[]
        )
        where user_id = NEW.user_id and name = tag_name;
      end if;
    end loop;
    
    return NEW;
  end if;

  return NEW;
end;
$$ language plpgsql;

-- Trigger to update tag usage counts
create trigger trigger_update_tag_usage_counts
after insert or update of tags or delete on qr_codes
for each row execute function update_tag_usage_counts();

-- Function to update tag updated_at timestamp
create or replace function update_tag_updated_at()
returns trigger as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$ language plpgsql;

-- Trigger to update tag timestamps
create trigger trigger_update_tag_timestamp
before update on qr_tags
for each row execute function update_tag_updated_at();
