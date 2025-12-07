-- Create storage bucket for QR code logos

-- Create the bucket if it doesn't exist
insert into storage.buckets (id, name, public)
values ('qr-logos', 'qr-logos', true)
on conflict (id) do nothing;

-- Enable public access for the bucket
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'qr-logos' );

-- Allow authenticated users to upload logos
create policy "Authenticated users can upload logos"
on storage.objects for insert
with check (
  bucket_id = 'qr-logos' 
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to update their own logos
create policy "Users can update own logos"
on storage.objects for update
using (
  bucket_id = 'qr-logos'
  and auth.role() = 'authenticated' 
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to delete their own logos
create policy "Users can delete own logos"
on storage.objects for delete
using (
  bucket_id = 'qr-logos'
  and auth.role() = 'authenticated'
  and (storage.foldername(name))[1] = auth.uid()::text
);
