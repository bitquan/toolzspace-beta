-- Add frame/border support to qr_codes table

-- Add new columns for frame customization
alter table qr_codes 
add column if not exists frame_style text default 'none' check (frame_style in ('none', 'square', 'rounded', 'dots', 'inspire')),
add column if not exists frame_color text default '#000000',
add column if not exists frame_text text,
add column if not exists frame_text_color text default '#000000';

-- Update existing rows to have default values
update qr_codes 
set frame_style = 'none'
where frame_style is null;
