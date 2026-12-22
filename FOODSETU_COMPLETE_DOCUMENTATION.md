# FoodSetu — Complete Technical & Functional Documentation

> **Document Scope:** Single source of truth for the **FoodSetu** codebase, verified directly against source files, SQL migrations, and configuration files in the repository. No existing project files were modified to produce this document.

---

## 1. Project Overview

### 1.1 What FoodSetu Is
**FoodSetu** (*"Setu"* = bridge) is a full-stack web application that connects food establishments holding edible surplus food (**Donors**) with charitable organizations, shelters, and volunteer groups (**NGOs**) capable of collecting and distributing that food before spoilage (`README.md`, `src/pages/LandingPage.tsx`).

### 1.2 Problem Solved & Why It Is Needed
Restaurants, hotels, bakeries, event caterers, hostels, and canteens regularly end service with wholesome, unserved food that has a short freshness window (`collection_deadline`). Simultaneously, community kitchens and shelters need reliable daily meals. Informal coordination via phone calls or messaging groups lacks:
- Structured food metadata (category, quantity, unit, prep time, veg/non-veg type, pickup deadline).
- Real-time visibility and atomic claim locking (preventing two NGOs from arriving for the same food).
- Verifiable physical handover accountability and historical tracking.

### 1.3 Primary Objectives & Target Users
- **Objectives:** Enable rapid surplus listing, real-time discovery (list + interactive map), conflict-free claiming/approval, real-time Donor–NGO chat, OTP-verified pickup handover, and audit history.
- **Target Users:**
  1. **Food Donors (`donor`):** Restaurants, hotels, catering services, bakeries, hostels, canteens.
  2. **Partner NGOs (`ngo`):** Registered charitable trusts, food-relief NGOs, community kitchens, volunteer rescue hubs.
  3. **Administrators (`admin`):** Platform operations staff overseeing listings and registered organizations.

### 1.4 Unique Value Proposition & Real-World Workflow (`Donate → Connect → Collect`)
1. **Donate:** Donor publishes a surplus batch with pickup window and optional photos (`AddDonationPage.tsx`).
2. **Connect:** NGOs discover open listings via search/filters (`BrowseDonationsPage.tsx`) or the Leaflet map (`LiveFoodRescueMapPage.tsx`), then either claim directly (`claimDonation` RPC) or submit a quantity-specific request (`requestClaim`).
3. **Collect:** Donor and NGO coordinate via real-time chat (`donation_messages`) or phone (`RiderTrackingModal.tsx`), NGO shares the **4-digit Pickup Handover OTP** (`pickup_otp`), and the donor confirms handover (`verify_pickup_handover` RPC).

---

## 2. Complete Website Structure

### 2.1 Public Routes (`src/App.tsx`)
| Route | Page Component | Purpose & Interactions |
| :--- | :--- | :--- |
| `/` | `LandingPage.tsx` | Hero section (`hero-community.webp`), `2.1 billion` food-insecurity impact section, 3-step *Donate → Connect → Collect* workflow, *Why FoodSetu* pillars, bottom CTA banner, `Navbar`, `Footer`, and quick Demo Donor / Demo NGO triggers. |
| `/login` | `LoginPage.tsx` | Email/password login via Supabase Auth (`signInWithPassword`) or local Demo fallback, password reset modal (`resetPasswordForEmail`), and one-click Demo Donor / Demo NGO login. |
| `/register` | `RegisterPage.tsx` | Role-selectable sign-up (`?role=donor` or `?role=ngo`) collecting full name, organization name, email, password, phone, and location. |
| `/dashboard` | `<Navigate to="/login" replace />` | Convenience redirect to login. |
| `*` | `NotFoundPage.tsx` | Fallback 404 page with navigation back home. |

### 2.2 Donor Portal Routes (`/donor`, guarded by `DashboardLayout requiredRole="donor"`)
| Route | Page Component | Purpose & Interactions |
| :--- | :--- | :--- |
| `/donor` | `DonorOverviewPage.tsx` | `<PageHeader />` with primary `Add New Donation` CTA + `Reports & Stats` modal, compact 3-stat row (`Available`, `Awaiting pickup`, `Collected`), Recent Donations (mobile card list + desktop table with `Confirm Pickup` OTP modal), and compact `Nearby Partner NGOs` map. |
| `/donor/donations` | `MyDonationsPage.tsx` | Unified tabbed workspace (`All`, `Requests`, `Active Pickups`, `Available`, `Completed`) with search, Accept/Decline NGO claim requests, `Contact Rider` (NGO info + Call + Real-time Chat), `Confirm Handover` (4-digit OTP), and listing cancellation. |
| `/donor/add` | `AddDonationPage.tsx` | Multi-field donation creation form with `Fill Sample Entry`, Veg/Non-Veg toggle, multi-image upload (`food-images` bucket), validation, and publish confirmation screen. |
| `/donor/map` | `LiveRescueMapPage.tsx` (`mode="donor"`) | Full-screen Leaflet map showing donor kitchen hub and `partner_ngos` pins with distance/search filters. |
| `/donor/history` | `DonationHistoryPage.tsx` | Archive of `Collected` / `Completed` donations with compact summary cards and `DonorDonationsView`. *(Accessible via direct URL/links; streamlined out of sidebar.)* |
| `/donor/notifications` | `NotificationsPage.tsx` | Role-filtered notifications (`donor`), auto-marks unread items as read on page open. |
| `/donor/profile` | `ProfilePage.tsx` | Organization summary, avatar upload (`avatars` bucket), and editable profile form. |

### 2.3 NGO Portal Routes (`/ngo`, guarded by `DashboardLayout requiredRole="ngo"`)
| Route | Page Component | Purpose & Interactions |
| :--- | :--- | :--- |
| `/ngo` | `NgoOverviewPage.tsx` | `<PageHeader />` (`Browse Food` CTA + `Reports & Stats` modal), compact 3-stat row (`Available nearby`, `Pending pickup`, `Collected`), **Nearest Available Donations** (top 3 `DonationCard`s), and compact `Live Food Rescue Map`. |
| `/ngo/browse` | `BrowseDonationsPage.tsx` | `<PageHeader />` + `BrowseDonationsSection.tsx` with live summary strip, category pills, search, distance dropdown (`Any distance`, `2.5 km`, `5 km`), `Available only` toggle, and `ClaimConfirmModal`. |
| `/ngo/map` | `LiveRescueMapPage.tsx` (`mode="ngo"`) | Full-screen Leaflet map of available (non-expired) donations with category, city area, distance, search, and `Show claimed` filters, plus detail sidebar and `ClaimConfirmModal`. |
| `/ngo/donations/:id` | `DonationDetailsPage.tsx` | Full donation details, image gallery/lightbox, donor contact info, `Claim Donation` / `Requested` button, and **4-digit Pickup Handover OTP** box when claimed by the current NGO. |
| `/ngo/claims` | `MyClaimsPage.tsx` | Tabbed claims workspace (`Active Pickups`, `Pending Requests`, `Direct Offers`, `Completed`) with search, `Pickup Handover OTP`, `Contact Donor` (Donor info + Call + Real-time Chat), `Mark as Picked Up`, `Accept`/`Decline` direct offers, and pickup feedback input. |
| `/ngo/history` | `CollectionHistoryPage.tsx` | Archive of `Collected` / `Completed` pickups with compact summary strip and `DonationCard` grid. *(Accessible via direct URL/links.)* |
| `/ngo/notifications` | `NotificationsPage.tsx` | Role-filtered notifications (`ngo`), auto-marks unread items as read on page open. |
| `/ngo/profile` | `ProfilePage.tsx` | Organization summary, avatar upload, and editable profile form. |

### 2.4 Admin Portal Routes (`/admin`, guarded by `DashboardLayout requiredRole="admin"`)
| Route | Page Component | Purpose & Interactions |
| :--- | :--- | :--- |
| `/admin` | `AdminOverviewPage.tsx` | Hidden internal console (no public nav link). Displays 4 KPI `StatCard`s and tabbed management for **All Donations** (search, status filter, `Mark Collected`, `Delete`) and **Organizations** (read-only table of Donors & NGOs). |
| `/admin/profile` | `ProfilePage.tsx` | Admin profile view & edit. |

### 2.5 Navigation & Route Protection (`DashboardLayout.tsx`)
- **Donor Sidebar:** `New Donation` button + `Overview`, `Donations` (red dot when pending requests exist), `Rescue Map`, `Notifications` (unread count badge), `Profile`.
- **NGO Sidebar:** `Overview`, `Browse Food`, `Rescue Map`, `My Claims`, `Notifications` (unread count badge), `Profile`.
- **Admin Sidebar:** `Overview`, `Profile`.
- **Route Guarding:** `DashboardLayout` waits for `isAuthReady`, redirects unauthenticated users to `/login` (preserving `state.from`), and redirects mismatched roles to their home portal (`/donor`, `/ngo`, or `/admin`).

---

## 3. Complete Feature Documentation

- **User Registration & Login:** Supabase Auth email/password + `on_auth_user_created` profile creation + password reset + isolated Demo Mode (`AppContext.tsx`). **Status:** *Fully Implemented*.
- **Profile & Avatar Management:** Edit full name, org name, phone, location, and upload avatar to `avatars` Storage bucket (`ProfilePage.tsx`). **Status:** *Fully Implemented*.
- **Donation Creation, Editing & Cancellation:** Donors publish food (`food-images` bucket upload, `< 5 MB`, future deadline validation), edit `Available` items (`DonorDonationsView.tsx`), or delete/cancel (`cancelDonation`). **Status:** *Fully Implemented*.
- **Browsing, Search, Sorting & Filtering:** Category pills, search across food/donor/location/area/category, distance filtering (`Any distance` = `9999`, `1 km`, `2.5 km`, `5 km`), status grouping (`Claimed` includes `Reserved`/`Picked Up`; `Collected` includes `Completed`), and expiry filtering (`collectionDeadline > nowMs`). **Status:** *Fully Implemented*.
- **Direct Claiming & Claim Request Workflow:**
  - Direct atomic claim (`claim_donation` RPC). **Status:** *Fully Implemented*.
  - Quantity-based `ClaimRequest` submission (`requestClaim`), cancellation (`cancelClaimRequest`), atomic donor approval (`accept_claim_request` RPC), and rejection (`rejectClaimRequest`), with `Requested` button state across cards, map, and details page. **Status:** *Fully Implemented*.
- **4-Digit Pickup Handover OTP:** Generated server-side in `claim_donation()`, `accept_claim_request()`, and `respond_direct_offer()` (and in Demo Mode), displayed to the claiming NGO, and verified by the donor via `HandoverOtpModal` + `verify_pickup_handover()` RPC. **Status:** *Fully Implemented* *(requires `supabase/pickup_otp.sql` run in Supabase)*.
- **Real-Time Donor–NGO Chat:** `RiderTrackingModal.tsx` (Contact Donor/NGO modal) loads history and subscribes to `postgres_changes` on `public.donation_messages` (with cross-tab `localStorage` fallback in Demo Mode). **Status:** *Fully Implemented* *(requires `supabase/chat_messages.sql` run in Supabase)*.
- **Notifications Center:** Server-side `trg_claim_request_notify` trigger + `accept_claim_request()` + `respond_direct_offer()` insert notifications; `NotificationsPage.tsx` auto-marks unread items read on open. **Status:** *Fully Implemented* *(requires `supabase/claim_requests_and_notifications.sql` run in Supabase)*.
- **Direct Offers, 2-Step Handover (`Picked Up` → `Completed`), & Pickup Feedback:** Wired in `AppContext.tsx` and `supabase/p1_workflows_and_verification.sql`. **Status:** *Fully Implemented in code* *(requires `p1_workflows_and_verification.sql` run in Supabase)*.
- **Live Rescue Map:** Interactive Leaflet map with `partner_ngos` DB query (`AppContext.tsx`). **Status:** *Partially Implemented / Simulated* (map pin coordinates use deterministic hash offsets around `[19.076, 72.8777]`, and `addDonation()` assigns random `distance_km` `1.2–5.7`).
- **Partner NGO Ratings:** `mapPartnerNgoRow()` (`src/lib/mappers.ts`) assigns hardcoded `ratingAvg: 4.8` and `ratingCount: 20`. **Status:** *Simulated*.
- **NGO Document/License Verification:** Removed by user request; any registered NGO can claim food immediately. **Status:** *Missing / Not Implemented*.

---

## 4. Frontend Architecture

- **Framework & Build:** React 19.3.1 + TypeScript ~7.0.2 + Vite 8.4.3 (`vite.config.ts` with `@vitejs/plugin-react` and `@tailwindcss/vite`).
- **Routing:** `BrowserRouter` in `src/App.tsx` with nested `<Route element={<DashboardLayout requiredRole="..." />}>`.
- **Global State (`src/context/AppContext.tsx`):** Single `AppProvider` exposing `useApp()`. Manages auth session bootstrap, `onAuthStateChange`, `postgres_changes` realtime channel (`foodsetu-realtime`), `isDemoUserRef` guard, optimistic/synced mutations, and toast notifications (`ToastContainer.tsx`).
- **Data Mapping (`src/lib/mappers.ts`):** Converts PostgreSQL snake_case rows (`ProfileRow`, `DonationRow`, `ClaimRequestRow`, `NotificationRow`, `PartnerNgoRow`) into camelCase TypeScript interfaces (`src/types/index.ts`).
- **Reusable UI Components (`src/components/ui/`):** `Button`, `PageHeader`, `DonationCard`, `StatusBadge`, `StatCard`, `EmptyState`, `ModalDialog`, `ReportsModal`, `ThemeToggle`, `ToastContainer`, `Logo`.
- **Utilities (`src/utils/formatters.ts`):** Date/time formatting and avatar initials (`getInitials`).
- **Styling (`src/index.css`):** Tailwind CSS v4 with custom `@theme` tokens, class-based dark mode (`@custom-variant dark (&:where(.dark, .dark *));`), Leaflet dark tile inversion, and native `<dialog>` backdrop rules.

---

## 5. Backend Architecture

FoodSetu uses a **Serverless BaaS** architecture powered by **Supabase** (`src/lib/supabase.ts`):
- **Client Initialization:** Reads `VITE_SUPABASE_URL` (normalized via `new URL(url).origin`) and `VITE_SUPABASE_ANON_KEY`. Exports `isSupabaseConfigured` and `supabase` (`null` when unconfigured).
- **Auth:** `supabase.auth.signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail`, `getSession`, `onAuthStateChange`.
- **Database Communication:** Direct PostgREST queries via `supabase.from(...)` with relational joins (`DONATION_SELECT`, `CLAIM_REQUEST_SELECT`) and `supabase.rpc(...)` for atomic operations.
- **Realtime:**
  - `AppContext.tsx` subscribes to `postgres_changes` (`event: '*'`) on `donations`, `claim_requests`, and `notifications`.
  - `RiderTrackingModal.tsx` subscribes to `postgres_changes` (`event: 'INSERT'`, `filter: donation_id=eq.<id>`) on `donation_messages`.
- **Storage Uploads:** `uploadDataUrlIfNeeded()` converts base64 data URLs to `Blob`s and uploads them to public buckets `food-images` and `avatars` under `<userId>/<timestamp>-<rand>.<ext>`.
- **Demo Mode Isolation:** `isDemoUser(user)` checks `!UUID_REGEX.test(user.id)` so demo sessions never query or mutate Supabase and persist only in `localStorage` (`foodsetu_app_state_v1` and `foodsetu_demo_chat_<id>`).

---

## 6. Database Documentation (PostgreSQL / Supabase)

Defined across `supabase/schema.sql`, `supabase/claim_requests_and_notifications.sql`, `supabase/security_hardening.sql`, `supabase/p1_workflows_and_verification.sql`, `supabase/pickup_otp.sql`, `supabase/chat_messages.sql`, and `supabase/seed.sql`:

### 6.1 Tables & Relationships

1. **`public.profiles`**
   - **PK:** `id uuid` (FK → `auth.users(id) ON DELETE CASCADE`).
   - **Columns:** `full_name`, `organization_name`, `organization_type`, `email` (`unique`), `phone`, `location`, `account_type` (`'donor' | 'ngo' | 'admin'`), `avatar_url`, `joined_date`, `updated_at`.
2. **`public.donations`**
   - **PK:** `id uuid` (`gen_random_uuid()`).
   - **FKs:** `donor_id` → `profiles(id) ON DELETE CASCADE`; `claimed_by_id` → `profiles(id) ON DELETE SET NULL`; `target_ngo_id` → `profiles(id) ON DELETE SET NULL`.
   - **Columns:** `food_name`, `description`, `category` (`Prepared Meals | Bakery | Fruits | Vegetables | Dairy | Other`), `quantity` (`> 0`), `unit`, `prep_date`, `prep_time`, `pickup_location`, `city_area`, `collection_deadline`, `image_url`, `status` (`Available | Pending | Reserved | Picked Up | Completed | Rejected | Expired | Claimed | Collected`), `distance_km`, `dietary_notes`, `packaging_type`, `claimed_at`, `picked_up_at`, `collected_at`, `completed_at`, `donor_feedback`, `ngo_feedback`, `target_ngo_name`, `pickup_otp`, `created_at`.
   - **Indexes:** `idx_donations_status_created`, `idx_donations_donor`, `idx_donations_claimed_by`, `idx_donations_category_area`, `idx_donations_target_ngo`.
3. **`public.claim_requests`**
   - **PK:** `id uuid`.
   - **FKs:** `donation_id` → `donations(id) ON DELETE CASCADE`; `ngo_id` → `profiles(id) ON DELETE CASCADE`.
   - **Columns:** `requested_quantity` (`> 0`), `note`, `status` (`Pending | Accepted | Rejected | Cancelled`), `created_at`, `updated_at`.
   - **Indexes:** `idx_claim_requests_donation`, `idx_claim_requests_ngo`, `idx_claim_requests_status`, plus partial unique index `idx_claim_requests_unique_pending` on `(donation_id, ngo_id) WHERE (status = 'Pending')`.
4. **`public.notifications`**
   - **PK:** `id uuid`.
   - **FK:** `recipient_id` → `profiles(id) ON DELETE CASCADE`.
   - **Columns:** `role` (`donor | ngo | admin`), `title`, `message`, `read` (`boolean`), `created_at`.
   - **Indexes:** `idx_notifications_recipient`, `idx_notifications_unread`.
5. **`public.donation_messages`**
   - **PK:** `id uuid`.
   - **FKs:** `donation_id` → `donations(id) ON DELETE CASCADE`; `sender_id` → `profiles(id) ON DELETE CASCADE`.
   - **Columns:** `sender_role` (`donor | ngo | admin`), `sender_name`, `message` (non-empty check), `created_at`.
   - **Index:** `idx_donation_messages_donation_created`.
6. **`public.partner_ngos`**
   - **PK:** `id uuid`.
   - **Columns:** `name`, `organization_type`, `distance_km`, `address`, `phone`, `capacity_meals`, `active_volunteers`, `focus_area`, `created_at`.

### 6.2 Functions, Triggers & RPCs
- `handle_new_user()` (`trg`: `on_auth_user_created` on `auth.users`) — creates `profiles` row, clamping self-signup roles to `'donor'` or `'ngo'`.
- `is_admin()` — returns `true` if `auth.uid()` has `account_type = 'admin'`.
- `set_claim_request_updated_at()` (`trg_claim_requests_updated_at`) — updates `updated_at`.
- `notify_claim_request_events()` (`trg_claim_request_notify`) — inserts donor + NGO notifications on `INSERT` (`Pending`) and NGO decline notification on `UPDATE` (`Pending → Rejected` unless `foodsetu.skip_reject_notif = 'on'`).
- `claim_donation(p_donation_id)` — atomic claim + 4-digit `pickup_otp` generation + expiry check (`collection_deadline > now()`).
- `accept_claim_request(p_request_id)` — row-locked (`FOR UPDATE`) acceptance, rejects competing pending requests, sets `Claimed` + 4-digit `pickup_otp`, and notifies NGOs.
- `respond_direct_offer(p_donation_id, p_accept)` — accepts (`Reserved` + 4-digit `pickup_otp`) or declines (`Rejected`) direct offers and notifies the donor.
- `verify_pickup_handover(p_donation_id, p_otp)` — validates 4-digit `pickup_otp` and marks donation `Completed`.

---

## 7. User Roles and Permissions

| Role | Accessible Routes | Allowed Actions | Restrictions |
| :--- | :--- | :--- | :--- |
| **Donor** (`donor`) | `/donor`, `/donor/donations`, `/donor/add`, `/donor/map`, `/donor/history`, `/donor/notifications`, `/donor/profile` | Create/edit/cancel own `Available` donations, accept/decline NGO `claim_requests`, chat/call claiming NGO, verify 4-digit OTP to confirm handover, leave feedback, edit own profile/avatar. | Cannot claim donations, cannot see NGO-only browse/claims pages, cannot change own `account_type`, cannot view uninvolved users' profiles (under `security_hardening.sql`). |
| **NGO** (`ngo`) | `/ngo`, `/ngo/browse`, `/ngo/map`, `/ngo/donations/:id`, `/ngo/claims`, `/ngo/history`, `/ngo/notifications`, `/ngo/profile` | Browse & filter available non-expired donations, claim directly or submit/cancel `claim_requests`, accept/decline direct offers, view 4-digit `pickup_otp`, chat/call donor, mark `Picked Up`, leave feedback, edit own profile/avatar. | Cannot create/delete donations, cannot view other NGOs' private claims, cannot change own `account_type`. |
| **Admin** (`admin`) | `/admin`, `/admin/profile` | View all donations & registered organizations, mark any donation `Collected`, delete any donation. | Must be promoted directly in SQL (`UPDATE public.profiles SET account_type = 'admin' ...`); cannot self-register as admin. |

---

## 8. Technology Stack

| Technology | Version (`package.json`) | Purpose | Where Used | Relevance to FoodSetu |
| :--- | :--- | :--- | :--- | :--- |
| React & React DOM | `^19.3.1` | UI component rendering | `src/` | Interactive dashboards, modals, real-time state updates |
| TypeScript | `~7.0.2` | Static type safety | `src/types/`, `src/lib/` | Prevents schema/mapper mismatches across 46 source files |
| Vite | `^8.4.3` | Dev server & bundler | `vite.config.ts` | Fast HMR and optimized production `dist/` builds |
| Tailwind CSS (`@tailwindcss/vite`) | `^4.3.5` | Utility-first styling & dark mode | `src/index.css`, components | Consistent minimal SaaS UI and mobile responsiveness |
| React Router DOM | `^7.18.8` | Client-side routing | `src/App.tsx`, `DashboardLayout.tsx` | Role-guarded nested routes |
| `@supabase/supabase-js` | `^2.120.1` | BaaS SDK | `src/lib/supabase.ts`, `AppContext.tsx` | Auth, PostgreSQL REST/RPC, Storage, WebSocket Realtime |
| Leaflet (`@types/leaflet`) | `^1.9.4` (`^1.9.23`) | Interactive map | `LiveFoodRescueMap.tsx` | Visualizes nearby donations & partner NGOs |
| Lucide React | `^1.94.0` | Iconography | All UI & pages | Uniform lightweight vector icons |
| Oxlint | `^1.97.0` | Static linting | `npm run lint`, `.oxlintrc.json` | Fast code-quality checks |
| Cloudflare Workers | Static Assets (`wrangler.jsonc`) | Edge hosting | `wrangler.jsonc`, `dist/` | Global CDN hosting with SPA fallback |

---

## 9. Complete User Workflows

1. **Donor Registration & Creation:** Register (`/register?role=donor`) → `on_auth_user_created` creates profile → `/donor` → click `Add New Donation` (`/donor/add`) → upload image (`food-images`) + submit → `donations` row created (`Available`).
2. **NGO Registration & Discovery:** Register (`/register?role=ngo`) → `/ngo` → browse cards (`/ngo/browse`) or map (`/ngo/map`) → filter by category, distance, location, or search → open `/ngo/donations/:id`.
3. **Direct Claiming:** NGO clicks `Claim Batch` / `Claim Donation` → calls `claim_donation()` RPC → atomically locks row as `Claimed` and generates 4-digit `pickup_otp`.
4. **Claim Request & Approval:** NGO submits quantity + note (`requestClaim`) → `claim_requests` row (`Pending`) → `trg_claim_request_notify` notifies Donor & NGO → Donor opens `/donor/donations` (`Requests` tab) → clicks `Accept` → `accept_claim_request()` atomically sets `Accepted`, rejects competing requests, marks donation `Claimed`, generates 4-digit `pickup_otp`, and notifies NGOs.
5. **Pickup, Chat & OTP Handover:** NGO views `pickup_otp` on `/ngo/claims` or `/ngo/donations/:id` → NGO & Donor coordinate via `Contact Donor` / `Contact Rider` (real-time `donation_messages` chat or `tel:` call) → NGO clicks `Mark as Picked Up` (`Picked Up`) → Donor clicks `Confirm Handover` → enters 4-digit OTP in `HandoverOtpModal` → `verify_pickup_handover()` sets status `Completed`.
6. **Notifications:** Triggered server-side (`trg_claim_request_notify`, `accept_claim_request`, `respond_direct_offer`) → badge appears in sidebar → opening `/donor/notifications` or `/ngo/notifications` automatically marks unread notifications as read.
7. **History:** Completed pickups appear under `Completed` tab in `MyDonationsPage` / `MyClaimsPage`, and in `/donor/history` / `/ngo/history`.
8. **Admin Operations:** Admin signs in → `/admin` → searches/filters all donations and organizations, marks donations `Collected`, or deletes invalid listings.

---

## 10. UI/UX and Design System

- **Design Language:** Minimal, SaaS-inspired interface (`PageHeader`, flat `1px` bordered `rounded-xl` cards, restrained shadows).
- **Color Palette:** `#FAFAFA` / `#090B0A` canvas, `#FFFFFF` / `#111513` card surfaces, `#166534` forest green primary CTAs, `#F59E0B` warm amber accents on landing/badges, and semantic emerald/amber/sky/red status pills.
- **Typography:** `Manrope` (headings/KPIs) and `Inter` (body/tables/labels) loaded via Google Fonts (`index.html`).
- **Navigation & Responsive Behaviour:** Collapsible `<dialog>` mobile drawer below `lg`, `md:hidden` mobile card lists replacing wide tables on `DonorOverviewPage` and `MyDonationsPage`, responsive `max-h-[90vh]` modals.
- **Remaining Visual Inconsistencies:** `AddDonationPage.tsx` and `DonationDetailsPage.tsx` still contain some legacy `#202820` / `#176B45` utility classes (adapted in dark mode via `index.css` overrides) rather than explicit `zinc-*` / `#166534` / `dark:*` classes.

---

## 11. Security and Data Protection

- **Authentication:** Supabase JWT auth with `persistSession` & `autoRefreshToken`. Demo users are isolated via `isDemoUser()` (`!UUID_REGEX.test(user.id)`).
- **Role-Based Access Control:** `handle_new_user()` blocks self-signup as `'admin'`; `profiles_update_own` prevents users from modifying `account_type`.
- **Row Level Security (RLS):** Enabled on all 6 tables (`profiles`, `donations`, `claim_requests`, `notifications`, `donation_messages`, `partner_ngos`) and `storage.objects`. `notifications_insert_admin_only` blocks spoofed client notification inserts.
- **Atomic Concurrency:** `claim_donation()`, `accept_claim_request()`, `respond_direct_offer()`, and `verify_pickup_handover()` run as `SECURITY DEFINER` with `set search_path = public` and row locks (`FOR UPDATE`).
- **Privacy & Gaps:**
  - `security_hardening.sql` restricts `profiles_select_authenticated` to active counterparties (including `claim_requests` participants).
  - **Known Gaps:** No server-side CAPTCHA or custom rate limiting; unverified NGOs can claim food immediately (by design per user instruction); `food-images` and `avatars` buckets are `public = true` (anyone with a direct URL can read images).

---

## 12. Deployment and Configuration

- **Build Process:** `npm run build` runs `tsc -b && vite build`, outputting static assets to `dist/` (latest verified build: 2,323 modules, 429ms, 0 errors).
- **Environment Variables (`.env.example`):**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - *(Build environment recommends `NODE_VERSION=22` for Vite 8.)*
- **Cloudflare Workers (`wrangler.jsonc`):**
  ```jsonc
  {
    "name": "foodsetu",
    "compatibility_date": "2025-01-01",
    "assets": {
      "directory": "./dist",
      "not_found_handling": "single-page-application"
    }
  }
  ```
- **Required Supabase Setup (`supabase/SETUP.md` + migrations):**
  1. Run SQL scripts in order: `schema.sql` → `claim_requests_and_notifications.sql` → `security_hardening.sql` → `p1_workflows_and_verification.sql` → `pickup_otp.sql` → `chat_messages.sql` → *(optional)* `seed.sql`.
  2. Configure **Authentication → URL Configuration** (`Site URL` and `Redirect URLs`) to the live Cloudflare domain.
  3. Promote admin user in SQL (`account_type = 'admin'`).
- **Current Deployment Limitations:**
  - Presence of `on_auth_user_created` trigger in the live Supabase project **Needs verification** via `pg_trigger`.
  - Production JS bundle is ~899 kB (triggers Vite's `> 500 kB` chunk-size warning).

---

## 13. Current Implementation Status

| Feature | Status | Notes |
| :--- | :--- | :--- |
| Landing Page, Hero WebP & Impact Section | **Fully Implemented** | Preloaded `hero-community.webp` (254 KB) + `2.1 billion` callout. |
| Supabase Auth & Demo Mode Isolation | **Fully Implemented** | Live JWT auth + `localStorage` fallback. |
| Donor & NGO Redesigned Dashboards | **Fully Implemented** | `PageHeader`, compact status rows, unified tabs, mobile cards. |
| Donation CRUD + Image Storage | **Fully Implemented** | `food-images` & `avatars` buckets. |
| Atomic Claiming & Claim Requests | **Fully Implemented** | `claim_donation()` & `accept_claim_request()` RPCs + `Requested` state. |
| Notifications & Auto-Read | **Fully Implemented** | Server-side `trg_claim_request_notify` + auto-read on open *(verify SQL run in live DB)*. |
| 4-Digit Pickup Handover OTP | **Fully Implemented** | Generated on claim/accept; verified in `HandoverOtpModal` *(verify `pickup_otp.sql` run in live DB)*. |
| Real-Time Donor–NGO Chat | **Fully Implemented** | `donation_messages` Realtime + Demo `localStorage` sync *(verify `chat_messages.sql` run in live DB)*. |
| Direct Offers, 2-Step Handover & Feedback | **Fully Implemented** | Wired to Supabase + `respond_direct_offer()` *(verify `p1_workflows_and_verification.sql` run in live DB)*. |
| Admin Console | **Fully Implemented** | Donations management & organization directory. |
| Live Rescue Map & Distances | **Simulated** | Uses deterministic Mumbai hash coordinates and random `distance_km` on new donations. |
| Partner NGO Ratings | **Simulated** | `mapPartnerNgoRow` hardcodes `ratingAvg: 4.8`, `ratingCount: 20`. |
| NGO Document Verification | **Missing** | Intentionally omitted so NGOs can claim immediately. |
| Automated Unit / E2E Tests | **Missing** | No test runner configured in `package.json`. |
| Live `on_auth_user_created` Trigger | **Needs Verification** | Confirm via `pg_trigger` in Supabase SQL Editor. |

---

## 14. Known Issues and Future Improvements

### Existing Bugs & Limitations
- **Lint Warnings (3 warnings, 0 errors in `npm run lint`):**
  - `LiveFoodRescueMap.tsx:182`: `react-hooks(exhaustive-deps)` (`hubCoords` in initial map `useEffect`).
  - `RiderTrackingModal.tsx:102`: `react(set-state-in-effect)` (`setLoadingChat(true)` inside `useEffect`).
  - `AppContext.tsx:1740`: `react(only-export-components)` on `useApp` export.
- **Simulated Geolocation:** Pins and `distance_km` do not reflect real street addresses.
- **Unpaginated Fetches:** `fetchSupabaseData()` loads all visible rows on every realtime event.
- **Large Single JS Bundle:** ~899 kB chunk without `React.lazy()` route splitting.

### Recommended Future Improvements
1. **Real Geocoding & Haversine Distance:** Store `latitude`/`longitude` on `profiles` and `donations` via geocoding API.
2. **Route-Level Code Splitting:** Lazy-load `/donor/*`, `/ngo/*`, `/admin/*` pages via `React.lazy()`.
3. **Automated Expiration Job:** Schedule a Supabase `pg_cron` or Edge Function to mark expired listings (`collection_deadline <= now()`) as `'Expired'`.
4. **Pagination & Automated Tests:** Add query pagination and Vitest / Playwright coverage.

---

## 15. Important Project Information

### 15.1 Repository Directory Structure
```text
c:\hackathon\
├── .env.example
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── README.md
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
├── wrangler.jsonc
├── public/
│   ├── favicon.svg / icons.svg
│   └── images/ (hero-community.webp, food-*.jpg)
├── supabase/
│   ├── SETUP.md
│   ├── schema.sql
│   ├── claim_requests_and_notifications.sql
│   ├── security_hardening.sql
│   ├── p1_workflows_and_verification.sql
│   ├── pickup_otp.sql
│   ├── chat_messages.sql
│   └── seed.sql
└── src/
    ├── App.tsx, main.tsx, index.css
    ├── context/AppContext.tsx
    ├── data/mockData.ts
    ├── lib/ (supabase.ts, mappers.ts)
    ├── types/index.ts
    ├── utils/formatters.ts
    ├── components/
    │   ├── donor/ (DonorDonationsView.tsx, HandoverOtpModal.tsx, RiderTrackingModal.tsx)
    │   ├── layout/ (DashboardLayout.tsx, Footer.tsx, Navbar.tsx)
    │   ├── ngo/ (BrowseDonationsSection.tsx, ClaimConfirmModal.tsx, LiveFoodRescueMap.tsx)
    │   └── ui/ (Button.tsx, DonationCard.tsx, EmptyState.tsx, Logo.tsx, ModalDialog.tsx, PageHeader.tsx, ReportsModal.tsx, StatCard.tsx, StatusBadge.tsx, ThemeToggle.tsx, ToastContainer.tsx)
    └── pages/
        ├── LandingPage.tsx, LoginPage.tsx, RegisterPage.tsx, NotFoundPage.tsx
        ├── admin/AdminOverviewPage.tsx
        ├── donor/ (AddDonationPage.tsx, DonationHistoryPage.tsx, DonorOverviewPage.tsx, MyDonationsPage.tsx)
        ├── ngo/ (BrowseDonationsPage.tsx, CollectionHistoryPage.tsx, DonationDetailsPage.tsx, LiveRescueMapPage.tsx, MyClaimsPage.tsx, NgoOverviewPage.tsx)
        └── shared/ (NotificationsPage.tsx, ProfilePage.tsx)
```

### 15.2 Key Functions & Architectural Decisions
- `AppProvider` / `useApp()` (`src/context/AppContext.tsx`) — Central state & Supabase/Demo dual-mode orchestrator (`isDemoUser()`, `fetchSupabaseData()`, `claimDonation()`, `requestClaim()`, `acceptClaimRequest()`, `confirmHandover()`, `submitFeedback()`).
- `uploadDataUrlIfNeeded()` (`src/lib/supabase.ts`) — Handles base64-to-Blob upload into Supabase Storage.
- `mapProfileRow()`, `mapDonationRow()`, `mapClaimRequestRow()`, `mapNotificationRow()`, `mapPartnerNgoRow()` (`src/lib/mappers.ts`) — Strict DB-to-UI normalization layer.
- **Architectural Decision:** Concurrency-sensitive operations (`claim_donation`, `accept_claim_request`, `respond_direct_offer`, `verify_pickup_handover`) and notification generation (`trg_claim_request_notify`) are enforced inside PostgreSQL `SECURITY DEFINER` functions rather than client-side read-modify-write calls.
