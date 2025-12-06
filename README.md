# Toolzspace Beta

Modern toolbox platform built with Next.js 14, Supabase, and Stripe. À la carte studio subscriptions at $2/month.

## 🚀 Features

- **23 Free Tools** - No login required, client-side only
- **10 Premium Studios** - Full data management apps
- **Magic Link Auth** - Simple Supabase authentication
- **Per-Studio Billing** - $2/month per studio via Stripe
- **Dark Vibrant Theme** - Modern purple/pink gradient design

## 📦 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Auth & Database**: Supabase
- **Payments**: Stripe (Checkout + Customer Portal)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Language**: TypeScript

## 🏗️ Project Structure

```
toolzspace-beta/
├── app/
│   ├── (auth)/          # Auth pages
│   ├── studios/         # Premium studio apps
│   ├── tools/           # Free tools
│   ├── api/             # API routes
│   └── page.tsx         # Homepage
├── components/
│   ├── ui/              # Reusable UI components
│   ├── studios/         # Studio-specific components
│   └── tools/           # Tool-specific components
├── lib/
│   ├── supabase/        # Supabase clients
│   └── stripe/          # Stripe utilities
└── public/              # Static assets
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Stripe account

### Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
STUDIO_PRICE_ID=price_xxx  # Create a $2/mo recurring product in Stripe
```

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## 📊 Supabase Schema

Create these tables in your Supabase project:

### `profiles` table
```sql
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  stripe_customer_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table profiles enable row level security;

-- Policy: Users can read their own profile
create policy "Users can read own profile"
  on profiles for select
  using (auth.uid() = id);

-- Policy: Users can update their own profile
create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);
```

### `subscriptions` table
```sql
create table subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  studio_id text not null,
  stripe_subscription_id text unique not null,
  status text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  
  unique(user_id, studio_id)
);

-- Enable RLS
alter table subscriptions enable row level security;

-- Policy: Users can read their own subscriptions
create policy "Users can read own subscriptions"
  on subscriptions for select
  using (auth.uid() = user_id);
```

### `studio_data` table (for QR codes, invoices, etc.)
```sql
create table studio_data (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  studio_id text not null,
  data jsonb not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table studio_data enable row level security;

-- Policy: Users can CRUD their own studio data
create policy "Users can manage own studio data"
  on studio_data for all
  using (auth.uid() = user_id);

-- Index for faster queries
create index studio_data_user_studio_idx on studio_data(user_id, studio_id);
```

## 💳 Stripe Setup

1. **Create Product**: Go to Stripe Dashboard → Products → Add Product
   - Name: "Studio Subscription"
   - Price: $2.00 USD
   - Billing period: Monthly
   - Copy the Price ID (starts with `price_`) to your `.env.local`

2. **Set up Webhook**: Go to Developers → Webhooks → Add Endpoint
   - URL: `https://your-domain.com/api/webhooks/stripe`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`

3. **Enable Customer Portal**: Settings → Billing → Customer Portal
   - Enable portal
   - Set return URL to your domain

## 🎯 Studios (Implementation Status)

### Phase 1: Fully Built ✅
- [x] QR Studio - QR code generation and tracking
- [x] Invoices Pro - Professional invoice management
- [x] Media Studio - Image/video tools

### Phase 2: Placeholder Pages 🚧
- [ ] Bookings Mini
- [ ] Data Studio
- [ ] DevTools
- [ ] Files Studio
- [ ] Text Studio
- [ ] Identity Studio
- [ ] Measure Studio

## 🔧 Free Tools (23 Total)

Implementation priority: 5 for MVP, then gradually add the rest.

### MVP Tools (First 5)
1. QR Code Generator
2. JSON Formatter
3. Base64 Encoder/Decoder
4. Color Picker
5. Unit Converter

### Remaining Tools
6. UUID Generator
7. Hash Generator
8. Password Generator
9. Markdown Preview
10. Lorem Ipsum Generator
11. Image Compressor
12. CSV to JSON Converter
13. URL Encoder/Decoder
14. Regex Tester
15. Timestamp Converter
16. IP Lookup
17. Character Counter
18. Case Converter
19. HTML Encoder/Decoder
20. SQL Formatter
21. JWT Decoder
22. Gradient Generator
23. Cron Expression Generator

## 📝 Development Workflow

### Commands
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Making Changes
1. Create feature branch
2. Make changes
3. Test locally
4. Run `npm run lint` and `npm run build`
5. Create PR

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables in Production
Don't forget to set all variables from `.env.example` in your hosting platform.

## 🎨 Design System

### Colors
- Background: `#0a0e27` → `#1a1147` → `#2d1b69` (gradient)
- Primary: Purple `#8B63D2` to Pink `#E91E63`
- Text: White with opacity variants

### Components
- Cards: `bg-white/5` with `border-white/10`
- Hover states: `bg-white/10` with `border-purple-500/50`
- Buttons: Gradient from purple to pink

## 📄 License

MIT

## 🙋 Support

For questions or issues, contact: [your-email]

---

Built with ❤️ using Next.js, Supabase, and Stripe
