-- Add A/B testing columns to qr_codes table
alter table qr_codes 
add column if not exists ab_testing_enabled boolean default false,
add column if not exists ab_variants jsonb;

-- Create index on ab_testing_enabled for filtering
create index if not exists idx_qr_codes_ab_testing_enabled 
on qr_codes(ab_testing_enabled);

-- Add comments
comment on column qr_codes.ab_testing_enabled is 'Whether A/B testing is enabled for this QR code';
comment on column qr_codes.ab_variants is 'Array of A/B test variants with URLs, traffic percentages, and performance metrics';

-- Example ab_variants structure:
-- [
--   {
--     "id": "variant-a",
--     "name": "Variant A", 
--     "url": "https://example.com/a",
--     "traffic_percentage": 50,
--     "scan_count": 0,
--     "conversion_count": 0
--   },
--   {
--     "id": "variant-b",
--     "name": "Variant B",
--     "url": "https://example.com/b", 
--     "traffic_percentage": 50,
--     "scan_count": 0,
--     "conversion_count": 0
--   }
-- ]
