-- Add password protection columns to qr_codes table
alter table qr_codes 
add column if not exists password_protected boolean default false,
add column if not exists password_hash text,
add column if not exists password_hint text,
add column if not exists unlock_limit integer,
add column if not exists unlock_attempts integer default 0;

-- Create index on password_protected for filtering
create index if not exists idx_qr_codes_password_protected 
on qr_codes(password_protected);

-- Add comments
comment on column qr_codes.password_protected is 'Whether this QR code requires a password to access';
comment on column qr_codes.password_hash is 'Hashed password for verification (never store plain text)';
comment on column qr_codes.password_hint is 'Optional hint to help users remember the password';
comment on column qr_codes.unlock_limit is 'Maximum number of unlock attempts allowed (null = unlimited)';
comment on column qr_codes.unlock_attempts is 'Current number of failed unlock attempts';

-- Note: Password should be hashed using bcrypt or similar on the server side
-- Example password verification flow:
-- 1. User enters password on unlock page
-- 2. Server hashes input and compares to password_hash
-- 3. If match, redirect to destination_url
-- 4. If no match, increment unlock_attempts
-- 5. If unlock_attempts >= unlock_limit, block access
