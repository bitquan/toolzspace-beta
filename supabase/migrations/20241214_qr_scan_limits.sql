-- Add scan limit columns to qr_codes table
alter table qr_codes 
add column if not exists scan_limit integer,
add column if not exists scan_limit_reset_schedule text,
add column if not exists last_reset_at timestamp with time zone;

-- Create index on scan_limit for filtering
create index if not exists idx_qr_codes_scan_limit 
on qr_codes(scan_limit) where scan_limit is not null;

-- Add comments
comment on column qr_codes.scan_limit is 'Maximum number of scans allowed (null = unlimited)';
comment on column qr_codes.scan_limit_reset_schedule is 'Reset schedule: daily, weekly, monthly, or null for one-time limit';
comment on column qr_codes.last_reset_at is 'Last time the scan count was reset';

-- Example scan limit scenarios:
-- 1. One-time limit: scan_limit=100, scan_limit_reset_schedule=null
--    - QR auto-disables after 100 scans
-- 2. Daily limit: scan_limit=50, scan_limit_reset_schedule='daily', last_reset_at=timestamp
--    - Resets to 0 scans every day at midnight
-- 3. Weekly limit: scan_limit=500, scan_limit_reset_schedule='weekly'
--    - Resets every Monday
-- 4. Monthly limit: scan_limit=1000, scan_limit_reset_schedule='monthly'
--    - Resets on 1st of each month
