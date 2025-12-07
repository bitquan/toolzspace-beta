-- Add gradient support to qr_codes table

-- Add new columns for gradient customization
alter table qr_codes 
add column if not exists gradient_type text default 'none' check (gradient_type in ('none', 'linear', 'radial')),
add column if not exists gradient_color1 text,
add column if not exists gradient_color2 text,
add column if not exists gradient_rotation integer default 0;

-- Update existing rows to have default values
update qr_codes 
set gradient_type = 'none'
where gradient_type is null;
