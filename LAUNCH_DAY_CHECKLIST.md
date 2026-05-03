# Launch Day Checklist (10 Minutes)

- **1) Health first**
  - Open `https://<your-app>.vercel.app/api/health`
  - Confirm `status` is `ok` and checks show `app=ok`, `env=ok`, `db=ok`
  - If degraded, stop and fix before users enter

- **2) Confirm today’s fixtures**
  - In Supabase, verify `public.matches` has correct `starts_at` for today
  - Ensure upcoming match status is `scheduled` (or your intended state)

- **3) Open the right auction rooms**
  - In `public.auctions`, set target room `status='live'`
  - Verify auction budget is correct (example: `100`)
  - Keep non-active rooms as `scheduled`

- **4) Pre-lock squad window check**
  - Open `/daily/<match_id>` as test user
  - Confirm countdown is running
  - Save one test squad successfully before lock

- **5) Lock behavior check**
  - After lock/start time, confirm daily squad updates are blocked
  - Ensure users get clear error from API/UI

- **6) Admin scoring readiness**
  - Login as admin and open `/admin`
  - Confirm match + player dropdowns load
  - Submit one sample stat row, then click recompute once

- **7) Leaderboard sanity**
  - Open `/leaderboards`
  - Verify points/ranks refresh after recompute
  - Spot-check captain/vice multiplier impact

- **8) Audit and logs**
  - Run in Supabase:
    - `select * from public.admin_audit_logs order by created_at desc limit 20;`
  - In Vercel logs, verify API entries include `requestId`

- **9) Security smoke test**
  - Non-admin user cannot access admin actions
  - User A cannot modify User B squads/bids (RLS working)

- **10) Communication fallback**
  - Keep one short message ready for users if issue appears:
    - `Scoring update in progress, standings refresh in a few minutes.`

## Quick SQL Snippets

```sql
-- Set auction live
update public.auctions
set status = 'live'
where id = '<auction_id>';
```

```sql
-- Close auction
update public.auctions
set status = 'closed'
where id = '<auction_id>';
```

```sql
-- Promote admin
update public.profiles
set role = 'admin'
where email = '<your_email@gmail.com>';
```

```sql
-- Latest admin actions
select * from public.admin_audit_logs
order by created_at desc
limit 20;
```
