# IPL Fantasy App Setup Checklist

Use this checklist to make the app fully working from your side.

## 1) Local machine setup

- [ ] Install Node.js LTS (v20+ recommended).
- [ ] Verify installation:
  - [ ] `node -v`
  - [ ] `npm -v`
- [ ] Open project folder:
  - [ ] `/Users/dhivyakrishnan/IPL Fantasy App`
- [ ] Install dependencies:
  - [ ] `npm install`

## 2) Supabase project setup

- [ ] Create a new Supabase project (free tier).
- [ ] In Supabase > Project Settings > API, copy:
  - [ ] Project URL
  - [ ] `anon` key
  - [ ] `service_role` key
- [ ] Copy `.env.example` to `.env.local`.
- [ ] Fill env values in `.env.local`:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`

## 3) Database migration setup (run in exact order)

- [ ] Run `supabase/migrations/001_init.sql`
- [ ] Run `supabase/migrations/002_phase2_gameplay.sql`
- [ ] Run `supabase/migrations/003_phase3_constraints_and_live_bids.sql`
- [ ] Run `supabase/migrations/004_phase4_lineup_lock.sql`
- [ ] Run `supabase/migrations/005_phase5_audit_logs.sql`
- [ ] Run `supabase/seed.sql`

## 4) Auth configuration

- [ ] In Supabase Auth, enable Email provider.
- [ ] Keep Email confirmation enabled.
- [ ] Add redirect URLs:
  - [ ] `http://localhost:3000`
  - [ ] `https://<your-app>.vercel.app` (after deploy)

## 5) Create admin user

- [ ] Sign up in app with allowed email (`@gmail.com` or `@yahoo.com`).
- [ ] Verify email from inbox.
- [ ] Promote yourself to admin using SQL:

```sql
update public.profiles
set role = 'admin'
where email = '<your_email@gmail.com>';
```

## 6) Seed players and matches

### Option A: CSV import (recommended)

- [ ] Update `data/players.csv` with real IPL 2026 players.
- [ ] Update `data/matches.csv` with IPL fixtures.
- [ ] Generate SQL:
  - [ ] `npm run import:csv`
- [ ] Run generated file in Supabase SQL editor:
  - [ ] `data/import.generated.sql`

### Option B: Manual insert

- [ ] Insert player records into `public.players`.
- [ ] Insert fixture records into `public.matches`.

## 7) Create auctions

- [ ] Insert tournament auction in `public.auctions`.
- [ ] Insert daily auctions in `public.auctions`.
- [ ] Ensure correct budget (example `100`).
- [ ] Keep `status='scheduled'` before start.
- [ ] Change to `status='live'` when auction starts.

## 8) Local run and functional checks

- [ ] Start app:
  - [ ] `npm run dev`
- [ ] Verify auth:
  - [ ] Signup/login works
  - [ ] Domain restriction works (`gmail/yahoo` only)
- [ ] Verify squads:
  - [ ] `/tournament` saves 15-player squad
  - [ ] `/daily/<match_id>` saves 11-player squad before lock
  - [ ] Daily lock blocks updates after match start
- [ ] Verify auction:
  - [ ] `/auction/<auction_id>` can place bids
  - [ ] Live bid feed updates
- [ ] Verify admin:
  - [ ] `/admin` loads matches and players
  - [ ] Save results
  - [ ] Recompute leaderboard
- [ ] Verify leaderboard:
  - [ ] `/leaderboards` reflects updates

## 9) Security checks

- [ ] Create two normal test users.
- [ ] Ensure User A cannot modify User B squads/bids.
- [ ] Ensure non-admin cannot use admin actions.
- [ ] Verify audit logs:

```sql
select * from public.admin_audit_logs
order by created_at desc
limit 20;
```

## 10) Go-live deployment (Vercel)

- [ ] Push code to GitHub.
- [ ] Import repo in Vercel.
- [ ] Set env vars in Vercel:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Deploy.
- [ ] Add production auth redirect URL in Supabase.
- [ ] Check health endpoint:
  - [ ] `https://<your-app>.vercel.app/api/health`
- [ ] Run launch checklist:
  - [ ] `LAUNCH_DAY_CHECKLIST.md`

## Done criteria

- [ ] Users can register/login with allowed domains.
- [ ] Teams/squads/auctions/admin/leaderboards all work.
- [ ] RLS and admin protections are verified.
- [ ] Health endpoint and audit logs are working in production.
