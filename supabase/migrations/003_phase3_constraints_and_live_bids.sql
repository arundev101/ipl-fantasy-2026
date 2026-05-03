create or replace function public.submit_tournament_squad(
  p_player_ids uuid[],
  p_captain_id uuid,
  p_vice_captain_id uuid
)
returns void
language plpgsql
security invoker
as $$
declare
  v_user_id uuid;
  v_wk_count int;
  v_bat_count int;
  v_ar_count int;
  v_bowl_count int;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'unauthorized';
  end if;

  if array_length(p_player_ids, 1) <> 15 then
    raise exception 'tournament squad must contain exactly 15 players';
  end if;

  if p_captain_id = p_vice_captain_id then
    raise exception 'captain and vice captain must be different';
  end if;

  if not (p_captain_id = any(p_player_ids)) or not (p_vice_captain_id = any(p_player_ids)) then
    raise exception 'captain and vice captain must be part of squad';
  end if;

  select
    count(*) filter (where p.role = 'WK'),
    count(*) filter (where p.role = 'BAT'),
    count(*) filter (where p.role = 'AR'),
    count(*) filter (where p.role = 'BOWL')
  into v_wk_count, v_bat_count, v_ar_count, v_bowl_count
  from public.players p
  where p.id = any(p_player_ids);

  if v_wk_count < 1 or v_wk_count > 2 then
    raise exception 'tournament WK must be between 1 and 2';
  end if;
  if v_bat_count < 4 or v_bat_count > 6 then
    raise exception 'tournament BAT must be between 4 and 6';
  end if;
  if v_ar_count < 1 or v_ar_count > 4 then
    raise exception 'tournament AR must be between 1 and 4';
  end if;
  if v_bowl_count < 3 or v_bowl_count > 6 then
    raise exception 'tournament BOWL must be between 3 and 6';
  end if;

  delete from public.user_tournament_squads where user_id = v_user_id;

  insert into public.user_tournament_squads (user_id, player_id, is_captain, is_vice_captain)
  select
    v_user_id,
    pid,
    pid = p_captain_id,
    pid = p_vice_captain_id
  from unnest(p_player_ids) as pid;
end;
$$;

create or replace function public.submit_daily_squad(
  p_match_id uuid,
  p_player_ids uuid[],
  p_captain_id uuid,
  p_vice_captain_id uuid
)
returns void
language plpgsql
security invoker
as $$
declare
  v_user_id uuid;
  v_wk_count int;
  v_bat_count int;
  v_ar_count int;
  v_bowl_count int;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'unauthorized';
  end if;

  if array_length(p_player_ids, 1) <> 11 then
    raise exception 'daily squad must contain exactly 11 players';
  end if;

  if p_captain_id = p_vice_captain_id then
    raise exception 'captain and vice captain must be different';
  end if;

  if not (p_captain_id = any(p_player_ids)) or not (p_vice_captain_id = any(p_player_ids)) then
    raise exception 'captain and vice captain must be part of squad';
  end if;

  select
    count(*) filter (where p.role = 'WK'),
    count(*) filter (where p.role = 'BAT'),
    count(*) filter (where p.role = 'AR'),
    count(*) filter (where p.role = 'BOWL')
  into v_wk_count, v_bat_count, v_ar_count, v_bowl_count
  from public.players p
  where p.id = any(p_player_ids);

  if v_wk_count < 1 or v_wk_count > 2 then
    raise exception 'daily WK must be between 1 and 2';
  end if;
  if v_bat_count < 3 or v_bat_count > 5 then
    raise exception 'daily BAT must be between 3 and 5';
  end if;
  if v_ar_count < 1 or v_ar_count > 3 then
    raise exception 'daily AR must be between 1 and 3';
  end if;
  if v_bowl_count < 3 or v_bowl_count > 5 then
    raise exception 'daily BOWL must be between 3 and 5';
  end if;

  delete from public.user_daily_squads where user_id = v_user_id and match_id = p_match_id;

  insert into public.user_daily_squads (user_id, match_id, player_id, is_captain, is_vice_captain)
  select
    v_user_id,
    p_match_id,
    pid,
    pid = p_captain_id,
    pid = p_vice_captain_id
  from unnest(p_player_ids) as pid;
end;
$$;

drop policy if exists "auction_bids_owner_all" on public.auction_bids;

create policy "auction_bids_owner_insert_update_delete"
on public.auction_bids for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "auction_bids_read_all"
on public.auction_bids for select
using (true);
