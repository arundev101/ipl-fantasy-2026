create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_allowed_email_domain check (
    email ~* '^[A-Za-z0-9._%+-]+@(gmail\\.com|yahoo\\.com)$'
  )
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  short_code text not null unique,
  name text not null unique
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id),
  name text not null,
  role text not null check (role in ('WK', 'BAT', 'AR', 'BOWL')),
  base_price numeric(6,2) not null default 1,
  skill_tier text not null default 'C' check (skill_tier in ('A', 'B', 'C')),
  active boolean not null default true
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  season int not null default 2026,
  team_a_id uuid not null references public.teams(id),
  team_b_id uuid not null references public.teams(id),
  starts_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'completed'))
);

create table if not exists public.user_tournament_squads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  player_id uuid not null references public.players(id),
  is_captain boolean not null default false,
  is_vice_captain boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, player_id)
);

create table if not exists public.user_daily_squads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  match_id uuid not null references public.matches(id),
  player_id uuid not null references public.players(id),
  is_captain boolean not null default false,
  is_vice_captain boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, match_id, player_id)
);

create table if not exists public.auctions (
  id uuid primary key default gen_random_uuid(),
  auction_type text not null check (auction_type in ('tournament', 'daily')),
  match_id uuid references public.matches(id),
  title text not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'closed')),
  budget numeric(8,2) not null default 100
);

create table if not exists public.auction_bids (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null references public.auctions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  player_id uuid not null references public.players(id),
  bid_amount numeric(8,2) not null check (bid_amount > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.auction_rosters (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null references public.auctions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  player_id uuid not null references public.players(id),
  winning_bid numeric(8,2) not null check (winning_bid > 0),
  unique (auction_id, player_id)
);

create table if not exists public.player_match_points (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id),
  player_id uuid not null references public.players(id),
  runs int not null default 0,
  wickets int not null default 0,
  stumpings int not null default 0,
  maidens int not null default 0,
  base_points numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (match_id, player_id)
);

create table if not exists public.leaderboards (
  id uuid primary key default gen_random_uuid(),
  board_type text not null check (board_type in ('tournament', 'daily')),
  match_id uuid references public.matches(id),
  user_id uuid not null references auth.users(id) on delete cascade,
  points numeric(12,2) not null default 0,
  rank int,
  updated_at timestamptz not null default now(),
  unique (board_type, match_id, user_id)
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'role', 'user'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.recompute_leaderboards()
returns void
language sql
security definer
as $$
  insert into public.leaderboards (board_type, match_id, user_id, points, updated_at)
  select
    'tournament',
    null,
    uts.user_id,
    sum(
      pmp.base_points
      * case
          when uts.is_captain then 2
          when uts.is_vice_captain then 1.5
          else 1
        end
    ) as points,
    now()
  from public.user_tournament_squads uts
  join public.player_match_points pmp on pmp.player_id = uts.player_id
  group by uts.user_id
  on conflict (board_type, match_id, user_id)
  do update set points = excluded.points, updated_at = now();
$$;

alter table public.profiles enable row level security;
alter table public.user_tournament_squads enable row level security;
alter table public.user_daily_squads enable row level security;
alter table public.auction_bids enable row level security;
alter table public.auction_rosters enable row level security;
alter table public.leaderboards enable row level security;

create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "tournament_squad_owner_all"
on public.user_tournament_squads for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "daily_squad_owner_all"
on public.user_daily_squads for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "auction_bids_owner_all"
on public.auction_bids for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "auction_rosters_owner_select"
on public.auction_rosters for select
using (auth.uid() = user_id);

create policy "leaderboards_read_all"
on public.leaderboards for select
using (true);

grant execute on function public.recompute_leaderboards() to authenticated;
