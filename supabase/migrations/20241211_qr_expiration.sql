-- Add expiration support to qr_codes table

-- Add new columns for expiration functionality
alter table qr_codes 
add column if not exists expires_at timestamp with time zone,
add column if not exists expired_redirect_url text;

-- Create index for efficient expiration queries
create index if not exists idx_qr_codes_expires_at on qr_codes(expires_at) where expires_at is not null;

-- Comment on columns
comment on column qr_codes.expires_at is 'Timestamp when the QR code expires and becomes inactive';
comment on column qr_codes.expired_redirect_url is 'Optional URL to redirect to when QR code is expired';
