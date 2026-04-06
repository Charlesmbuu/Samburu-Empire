# Virtual Mall System - Complete Setup Guide

A dynamic web application that simulates a real-world shopping mall with multiple independent stores, role-based management dashboards, Stripe payments, and gamification features.

## 🎯 Project Overview

The Virtual Mall System includes:
- **Multiple Stores**: Bookstore, Fashion, Cinema, Food Court, Offices, Mini-Hospital, Games/Challenges
- **User Roles**: Customer, Store Admin, CEO, HR, Finance, Founder
- **Features**: Shopping carts, Stripe payments, Cinema booking, Hospital appointments, Games & leaderboards, Challenges with rewards
- **Infrastructure**: Next.js, Supabase (PostgreSQL), Stripe (test mode), Tailwind CSS

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account (free tier works)
- A Stripe account (test keys)
- Git

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the entire SQL from `database/migrations.sql`
3. In **Authentication > Providers**, enable Email/Password auth
4. In **Storage**, create a bucket named `store-logos` and `product-images`

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret

NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

To get these values:
- **Supabase**: Settings > API > URL & Keys
- **Stripe**: Developers > API Keys > Copy test keys

### 4. Create Test User Accounts

Run this SQL in Supabase SQL Editor to create test accounts:

```sql
-- Create test users (you'll need to set proper passwords via Supabase Auth UI)
-- Or use the signup forms at localhost:3000/auth/sign-up

-- Customer User
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES (
  'customer-id-uuid',
  'customer@test.com',
  crypt('password', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{}'
);

INSERT INTO public.profiles (id, email, full_name, role, wallet_balance)
VALUES ('customer-id-uuid', 'customer@test.com', 'John Customer', ARRAY['customer'], 500);

-- Store Admin User
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES (
  'storeapp-id-uuid',
  'storeapp@test.com',
  crypt('password', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{}'
);

INSERT INTO public.profiles (id, email, full_name, role, wallet_balance)
VALUES ('storeapp-id-uuid', 'storeapp@test.com', 'Jane Store Admin', ARRAY['store_admin'], 0);

-- CEO User
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
VALUES (
  'ceo-id-uuid',
  'ceo@test.com',
  crypt('password', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{}'
);

INSERT INTO public.profiles (id, email, full_name, role, wallet_balance)
VALUES ('ceo-id-uuid', 'ceo@test.com', 'Alice CEO', ARRAY['ceo'], 0);

-- Later, create stores and products linked to these users
```

**Easier method**: Use the signup forms and assign roles manually in Supabase dashboard.

### 5. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📝 Testing

### Test Accounts

| Role | Email | Password | Dashboard |
|------|-------|----------|-----------|
| Customer | customer@test.com | password | `/dashboard/customer` |
| Store Admin | storeapp@test.com | password | `/dashboard/store` |
| CEO | ceo@test.com | password | `/dashboard/ceo` |
| HR | hr@test.com | password | `/dashboard/hr` |
| Finance | finance@test.com | password | `/dashboard/finance` |

### Test Stripe Payments

Use these test card numbers in checkout:

- **Successful payment**: 4242 4242 4242 4242
- **Declined payment**: 4000 0000 0000 0002
- **Requires authentication**: 4000 0025 0000 3155

Use any future expiry date and any 3-digit CVC.

### Test Flows

1. **Shopping**: Browse stores → Add to cart → Checkout with test card
2. **Cinema**: View cinema store → Book sessions → Use seat selection
3. **Games**: Play games → View leaderboards
4. **Challenges**: Start challenges → Complete tasks → Earn rewards
5. **Dashboards**: Switch roles using role selector in profile

## 🏗️ Folder Structure

```
virtual-mall/
├── app/                          # Next.js app directory
│   ├── page.tsx                  # Home/Explore page
│   ├── layout.tsx                # Root layout
│   ├── globals.css               # Global styles
│   ├── auth/
│   │   ├── sign-in/page.tsx      # Sign in page
│   │   ├── sign-up/page.tsx      # Sign up page
│   │   └── verify-email/page.tsx # Email verification
│   ├── stores/[id]/page.tsx      # Individual store pages
│   ├── cart/page.tsx             # Shopping cart
│   ├── checkout/page.tsx         # Checkout with Stripe
│   ├── games/page.tsx            # Games page
│   ├── challenges/page.tsx       # Challenges page
│   ├── orders/page.tsx           # Order history
│   ├── dashboard/
│   │   ├── store/page.tsx        # Store admin dashboard
│   │   ├── ceo/page.tsx          # CEO dashboard
│   │   ├── hr/page.tsx           # HR dashboard
│   │   └── finance/page.tsx      # Finance dashboard
│   └── api/
│       ├── create-payment-intent/route.ts  # Stripe payment creation
│       └── webhooks/stripe/route.ts        # Stripe webhooks
├── components/
│   ├── layout/Navbar.tsx         # Navigation bar
│   └── ...
├── context/
│   └── Providers.tsx             # Auth & Cart context providers
├── lib/
│   └── supabase.ts               # Supabase client setup
├── types/
│   └── index.ts                  # TypeScript types
├── database/
│   └── migrations.sql            # Database schema
├── public/                       # Static assets
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── tailwind.config.js            # Tailwind configuration
└── README.md                     # This file
```

## 🔑 Key Features Implemented

### ✅ Core Features
- [x] User authentication (email/password)
- [x] Role-based access control
- [x] Shopping cart system
- [x] Stripe payment integration (test mode)
- [x] Order management
- [x] Product inventory

### ✅ Store Types
- [x] Bookstore/Fashion/Food Court (products)
- [x] Cinema (sessions & booking with seat selection)
- [x] Hospital (appointment scheduling)
- [x] Games (free & paid with leaderboards)

### ✅ Dashboards
- [x] Customer dashboard (order history, profile)
- [x] Store Admin dashboard (products, orders, revenue)
- [x] CEO dashboard (all stores, global metrics)
- [x] HR dashboard (employees, payroll)
- [x] Finance dashboard (transactions, P&L)

### ✅ Gamification
- [x] Game scores & leaderboards
- [x] Challenges system
- [x] Badges & rewards
- [x] Wallet/credits system

### ⏳ Features to Add

- [ ] Real-time notifications (Supabase Realtime)
- [ ] Email notifications (Supabase Edge Functions)
- [ ] Advanced analytics & charts (Recharts)
- [ ] User reviews & ratings
- [ ] Wishlist/favorites
- [ ] Coupon system enhancement
- [ ] Mobile app (React Native)
- [ ] Admin user management interface
- [ ] Advanced search & filtering

## 🚢 Deployment to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/virtual-mall.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables:
   - Copy all from `.env.local`
5. Click "Deploy"

### 3. Configure Stripe Webhook

1. In Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-app.vercel.app/api/webhooks/stripe`
3. Select events: `payment_intent.succeeded` and `payment_intent.payment_failed`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET` in Vercel

### 4. Supabase Production Setup

1. Update `.env.local` on Vercel with production Supabase keys
2. Ensure all RLS policies are in place
3. Enable backups in Supabase

## 🔐 Security Best Practices

- ✅ Row-Level Security (RLS) enabled on all tables
- ✅ Environment variables for sensitive keys
- ✅ Password hashing via Supabase Auth
- ✅ Stripe webhook validation
- ✅ API route protection with authentication
- ✅ CORS configured for Stripe/Supabase

**To enhance**:
- Add rate limiting on API routes
- Enable 2FA for admin accounts
- Implement CSRF protection
- Add input validation/sanitization
- Enable HTTPS only (automatic on Vercel)

## 📊 Database Schema Overview

### Core Tables
- `profiles`: User information and roles
- `stores`: Store information
- `products`: Products for sale
- `orders` & `order_items`: Purchase records

### Features
- `cinema_sessions` & `cinema_bookings`: Movie bookings
- `hospital_appointments`: Medical appointments
- `games` & `game_scores`: Games and leaderboards
- `challenges` & `user_challenges`: Challenge system
- `employees` & `mall_finances`: HR and finance tracking

## 🛠️ Troubleshooting

### "Failed to create payment intent"
- Check Stripe keys in environment variables
- Ensure STRIPE_SECRET_KEY is correct
- Verify test mode is enabled

### "No store found"
- User must be assigned as store admin
- Store must exist with admin_user_id set to user ID
- Check database directly in Supabase

### "RLS policy error"
- Verify user is authenticated
- Check RLS policies in Supabase SQL
- Ensure auth.uid() matches user ID

### "Cart not persisting"
- Check browser localStorage is enabled
- Clear browser cache and try again

## 📚 API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/create-payment-intent` | POST | Create Stripe payment intent |
| `/api/webhooks/stripe` | POST | Handle Stripe webhooks |

## 🎨 UI Components

The app uses:
- Tailwind CSS for styling
- Radix UI for accessible components
- shadcn/ui inspired patterns
- Custom form components

## 📞 Support

For issues:
1. Check console error messages
2. Verify environment variables
3. Review Supabase logs
4. Check Stripe dashboard

## 📄 License

This project is provided as-is for educational and personal use.

---

**Ready to launch your mall? Start with `npm run dev` and welcome to Virtual Mall! 🏬✨**
