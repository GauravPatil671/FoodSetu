# FoodSetu — Supabase Database Setup

The frontend is already wired to switch automatically from **local demo mode** (`localStorage`) to **live Supabase** as soon as you add your project credentials.

## 1. Create a Supabase Project
1. Go to https://supabase.com and create a new free project.
2. Open **SQL Editor → New Query**, paste the full contents of [schema.sql](./schema.sql), and click **Run**.
3. *(Optional)* Run [seed.sql](./seed.sql) to populate the `partner_ngos` map directory.

## 2. Connect the Frontend
1. Copy `.env.example` to `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
2. In Supabase Dashboard → **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
3. Restart `npm run dev`.

## 3. Create Your Admin Account (Recommended)
1. Sign up once via `/register` with your admin email (e.g., `admin@yourdomain.com`).
2. Promote that account to `admin` in the Supabase SQL Editor:
   ```sql
   update public.profiles
   set account_type = 'admin',
       organization_name = 'FoodSetu Operations',
       organization_type = 'Platform Administration'
   where email = 'admin@yourdomain.com';
   ```
3. Sign out and sign back in — you will now be routed to `/admin` backed by live PostgreSQL data.
