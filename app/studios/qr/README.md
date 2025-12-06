# QR Studio Setup

## Database Schema

Run the SQL from `/lib/supabase/schema.sql` in your Supabase SQL Editor to create:

### Tables Created:

1. **qr_codes** - Store QR code data and settings
2. **qr_scans** - Track analytics for each QR code scan

### Features:

- ✅ Row Level Security (RLS) enabled
- ✅ Auto-increment scan counter via trigger
- ✅ Auto-update timestamp on modifications
- ✅ Indexed for performance
- ✅ User isolation (users can only see their own QR codes)

### Error Correction Levels:

- **L** (Low) - 7% recovery
- **M** (Medium) - 15% recovery (default)
- **Q** (Quartile) - 25% recovery
- **H** (High) - 30% recovery

## Features

### Core Functionality:

- ✅ Create custom QR codes with color customization
- ✅ Download QR codes as PNG
- ✅ Track scan counts
- ✅ Mark QR codes as active/inactive
- ✅ Search and filter QR codes
- ✅ Real-time preview
- ✅ Multiple error correction levels

### Analytics Dashboard:

- Total QR codes count
- Total scans across all codes
- Active QR codes count
- Individual QR code statistics

### Future Enhancements:

- [ ] Add logo overlay support
- [ ] Detailed scan analytics (location, device, time)
- [ ] QR code templates
- [ ] Batch QR code generation
- [ ] Custom URL shortener integration
- [ ] Export analytics reports
- [ ] QR code editing
- [ ] Tag management

## Usage

1. **Create QR Code**: Click "Create QR Code" button
2. **Customize**: Choose colors and error correction level
3. **Preview**: See live preview before creating
4. **Manage**: Download, copy, or delete QR codes
5. **Track**: View scan statistics for each code

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Database**: Supabase (PostgreSQL)
- **QR Generation**: qrcode.react
- **UI**: Tailwind CSS, Lucide Icons

## Notes

- QR codes are stored per user (RLS enforced)
- Scan tracking requires separate implementation (webhook/API endpoint)
- SVG format used for better quality and smaller file sizes
- PNG export available via client-side conversion
