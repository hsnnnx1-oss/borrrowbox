# BORROWBOX

Premium, responsive marketplace frontend built with React, Vite, React Router, Lucide icons, and Supabase.

## Run locally

Use Node.js 22 or newer:

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The key must be the project's publishable/anon key; never put a `service_role` or secret key in this frontend. Restart Vite after changing environment values.

Set `VITE_USE_DEMO_DATA=true` for a presentation/development dataset. Demo mode uses only `src/data/demoData.js`, bypasses Supabase authentication and never writes to Supabase. Set it to `false` or omit it to use actual Supabase data. Never mix demo and production records.

## Supabase setup

1. In the Supabase SQL Editor for your project, run the complete [`supabase/schema.sql`](./supabase/schema.sql) script.
2. Set the project URL and publishable/anon key in `.env.local`.
3. In Supabase Authentication settings, configure the allowed site URL and redirect URLs for your local and deployed app. Email/password sign-up uses Supabase email confirmation when it is enabled.

The schema creates profiles and private profile contacts, listings and listing options, requests, bookings, transactions, reviews, saved listings, and notifications. It enables row-level security and creates policies for user-owned records and marketplace listings. New auth users receive a profile automatically.

An accepted listing request creates a booking. When the listing owner marks a confirmed booking complete, the database records a transaction. These records represent marketplace activity only; this project does not process payments. Production data is not seeded automatically; development seed data is available separately.

## Development seed data

`supabase/seed.sql` adds 25 deterministic development listings across Rent, Borrow, Buy and Thrift. It uses only existing `auth.users`/`profiles` records as listing owners and never creates fake authentication users. Reviews are added only from existing completed transactions with valid buyer/owner profiles.

Run the seed only against a development Supabase project:
1. Install packages
Run this command to install the required dependencies.
Code:
File: Code
```
npm install @supabase/supabase-js @supabase/ssr
```

2. Add Supabase Library blocks
Install Supabase Library blocks via the shadcn registry.
Details:
Add UI components for auth, realtime, storage, and more at supabase.com/library.
Code:
File: Code
```
npx shadcn@latest add @supabase/supabase-client-nextjs
```

3. Set env variables
Add the following values to your env file.
Code:
File: .env.local
```
NEXT_PUBLIC_SUPABASE_URL=https://xngxcmzhogahlkyrfreu.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_4BF7P-DWmQjAaQn7LGq3Hg_j51Nt6Pk
```

4. Install Agent Skills (optional)
Agent Skills give AI coding tools ready-made instructions, scripts, and resources for working with Supabase more accurately and efficiently.
Code:
File: Code
```
npx skills add supabase/agent-skills
```
```sql
SET app.environment = 'development';
```

Then run the complete [`supabase/seed.sql`](./supabase/seed.sql) script in the Supabase SQL Editor. The script blocks unless the development environment setting is present, updates existing development profile locations to Indian locations, and is safe to rerun. It does not modify production records unless the production project intentionally contains the fixed development UUIDs.

## Data integration

`src/services/supabase.js` creates the shared Supabase client. `src/services/api.js` is the app's Supabase-backed data adapter for authentication and session restoration, marketplace search/filtering, item details, saved listings, requests, bookings and transactions, profiles, uploads, reviews, listing options, and notifications.

The Rent, Borrow, Buy, and Thrift views query available listings from Supabase. My Box reads the signed-in user's requests, bookings, and completed transactions. My Page loads that user's profile, reviews, and listings. A missing Supabase configuration is reported to the user rather than replaced with mock data.
