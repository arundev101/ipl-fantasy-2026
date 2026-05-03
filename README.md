# IPL 2026 Fantasy Web App

Next.js + Tailwind + Supabase fantasy app starter for:
- Tournament League
- Daily Match League
- Tournament Auction
- Daily Auction

## 1) Install

```bash
npm install
```

## 2) Configure env

Copy `.env.example` to `.env.local` and add values:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 3) Supabase setup

Run SQL from:
- `supabase/migrations/001_init.sql`
- `supabase/migrations/002_phase2_gameplay.sql`
- `supabase/migrations/003_phase3_constraints_and_live_bids.sql`
- `supabase/migrations/004_phase4_lineup_lock.sql`
- `supabase/migrations/005_phase5_audit_logs.sql`
- `supabase/seed.sql`

In Supabase Auth settings:
- Enable Email + Password.
- Enable Email confirmations.

## 4) Run app

```bash
npm run dev
```

## 5) Phase 2 routes

- Tournament squad: `/tournament`
- Daily squad: `/daily/<match_id>`
- Auction room: `/auction/<auction_id>`
- Leaderboards: `/leaderboards`
- Admin: `/admin`

## 5.1) Phase 3 upgrades

- Player picker UI with checkbox selection and captain/vice-captain dropdowns.
- SQL-enforced role constraints:
  - Tournament (15): WK 1-2, BAT 4-6, AR 1-4, BOWL 3-6
  - Daily (11): WK 1-2, BAT 3-5, AR 1-3, BOWL 3-5
- Live auction bids panel with automatic refresh through database change events.

## 6) Phase 4 upgrades

- Squad builder now supports search, role/team filters, and sorting.
- Daily match lineup lock countdown is visible on the daily squad page.
- Lineup lock is also enforced in SQL (`submit_daily_squad`) after match start time.
- Admin panel now has form-based result entry and one-click leaderboard recomputation.

## 6.1) Phase 5 hardening upgrades

- API payload validation for UUID fields, duplicate IDs, bid amount, and stat types.
- Admin audit logging for:
  - result entry updates
  - leaderboard recompute actions
- New `admin_audit_logs` table with admin-only read policy.
- Structured API logs with request IDs for critical write endpoints.
- Error boundaries added for safer production UX recovery.
- Health-check endpoint added at `/api/health`.
- CSV import utility:
  - input files: `data/players.csv`, `data/matches.csv`
  - command: `npm run import:csv`
  - output: `data/import.generated.sql` (run this in Supabase SQL editor)

## 7) Complete setup checklist (from your side)

### A) Machine prerequisites
- Install Node.js LTS (v20+ recommended).
- Install npm (bundled with Node) and verify:
  - `node -v`
  - `npm -v`
- Clone/open this project folder locally.

### B) App dependencies
- Run:
  - `npm install`

### C) Create Supabase project
- Create a new Supabase project (free tier).
- In Project Settings > API, copy:
  - Project URL
  - `anon` key
  - `service_role` key

### D) Configure local environment
- Copy `.env.example` to `.env.local`.
- Fill:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`

### E) Database + auth setup
- Open Supabase SQL Editor and run, in exact order:
  1. `supabase/migrations/001_init.sql`
  2. `supabase/migrations/002_phase2_gameplay.sql`
  3. `supabase/migrations/003_phase3_constraints_and_live_bids.sql`
  4. `supabase/migrations/004_phase4_lineup_lock.sql`
  5. `supabase/migrations/005_phase5_audit_logs.sql`
  6. `supabase/seed.sql`
- In Authentication > Providers:
  - enable Email provider
  - keep Email confirmations enabled
- In Authentication > URL Configuration:
  - add local redirect URL (for example `http://localhost:3000`)

### F) Create your admin account
- Sign up in app using your allowed email (`@gmail.com` or `@yahoo.com`).
- Verify email and log in once.
- In SQL Editor run:
  - `update public.profiles set role = 'admin' where email = 'your_email@gmail.com';`

### G) Seed gameplay data
- Insert players into `public.players`:
  - required: `team_id`, `name`, `role`, `base_price`, `skill_tier`
- Insert fixtures into `public.matches`:
  - required: `team_a_id`, `team_b_id`, `starts_at`, `status`
- Insert auction rooms into `public.auctions`:
  - set `auction_type` = `tournament` or `daily`
  - set `status` = `live` when bidding starts
  - set `budget` (example 100)
- Optional faster path via CSV:
  - update `data/players.csv` and `data/matches.csv`
  - run `npm run import:csv`
  - run generated SQL from `data/import.generated.sql` in Supabase

### H) Run and verify locally
- Start app:
  - `npm run dev`
- Basic checks:
  - user signup/login works and domain restriction is enforced
  - `/tournament` saves 15-player squad
  - `/daily/<match_id>` shows countdown and blocks after lock time
  - `/auction/<auction_id>` bid placement works and live feed updates
  - `/admin` can save stats and recompute leaderboard
  - `/leaderboards` shows updated points

### I) RLS and security checks
- Create 2 test users.
- Ensure one user cannot modify another user squad or bids.
- Ensure non-admin users cannot access admin actions.
- Confirm admin audit logs are being created by querying:
  - `select * from public.admin_audit_logs order by created_at desc limit 20;`

### J) Deploy to Vercel
- Push code to GitHub.
- Import repo into Vercel.
- Set env vars in Vercel project settings:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- Add production Auth redirect URL in Supabase:
  - `https://<your-project>.vercel.app`
- Deploy and test auth + admin + auction + squads in production.

### K) Go-live monitoring checks
- Open health endpoint:
  - `https://<your-project>.vercel.app/api/health`
  - Expect `status: "ok"` and all checks as `ok`
- Trigger one action each (squad save, bid, admin result save, leaderboard recompute).
- In Vercel logs, confirm structured entries include:
  - `message` and `requestId`
- In Supabase SQL editor, confirm audit rows:
  - `select * from public.admin_audit_logs order by created_at desc limit 20;`

## 8) Your activity checklist (quick)

- Create one admin user, then set `profiles.role = 'admin'` in Supabase SQL editor.
- Insert players into `public.players` with `team_id`, `role`, `base_price`, and `skill_tier`.
- Insert IPL fixtures into `public.matches`.
- Create auctions in `public.auctions` (`tournament` and `daily`, set `status = 'live'` when open).
- Use `/admin` page to post match stats and run leaderboard recomputation.
- Verify RLS by logging in as two different users and confirming cross-user edits fail.
- Verify audit logs are generated for admin actions.
- Deploy to Vercel and set all environment variables in project settings.

## Notes

- Signup only allows `@gmail.com` and `@yahoo.com`.
- Admin controls are at `/admin` and guarded by `profiles.role = 'admin'`.
- Player points follow Dream11-style rules:
  - Run: 1
  - Wicket: 30
  - Stumping: 8
  - Maiden: 12
  - Captain: 2x
  - Vice-Captain: 1.5x
