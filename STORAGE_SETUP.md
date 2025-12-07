# Supabase Storage Setup for QR Logos

## Quick Setup

You need to create a storage bucket for QR code logos before the logo upload feature will work.

### Option 1: SQL Editor (Recommended)

1. Go to [Supabase SQL Editor](https://app.supabase.com/project/rmijsnnsglhtxcngsgxe/sql/new)
2. Copy and paste the SQL from `supabase/migrations/20241207_qr_logos_storage.sql`
3. Click "Run" to execute

### Option 2: Storage UI

1. Go to [Supabase Storage](https://app.supabase.com/project/rmijsnnsglhtxcngsgxe/storage/buckets)
2. Click "New bucket"
3. Name: `qr-logos`
4. Check "Public bucket"
5. Click "Save"
6. Go to bucket policies and add:
   - Select: Public access
   - Insert/Update/Delete: Authenticated users only (filtered by user ID folder)

## What This Does

- Creates a public storage bucket named `qr-logos`
- Allows anyone to view/download logos (needed for QR codes to display)
- Only authenticated users can upload logos
- Users can only modify/delete their own logos (stored in folders by user ID)

## Testing

After setup, try creating a new QR code with a logo. The upload should work without errors.
