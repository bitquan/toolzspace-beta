-- Add shape customization columns to qr_codes table

-- Add new columns for shape customization
alter table qr_codes 
add column if not exists dot_style text default 'square' check (dot_style in ('square', 'rounded', 'dots', 'rounded-dots')),
add column if not exists corner_style text default 'square' check (corner_style in ('square', 'rounded', 'extra-rounded'));

-- Update existing rows to have default values
update qr_codes 
set dot_style = 'square', corner_style = 'square'
where dot_style is null or corner_style is null;
