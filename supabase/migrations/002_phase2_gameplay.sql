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

create or replace function public.place_bid(
  p_auction_id uuid,
  p_player_id uuid,
  p_bid_amount numeric
)
returns void
language plpgsql
security invoker
as $$
declare
  v_user_id uuid;
  v_budget numeric;
  v_status text;
  v_current_highest numeric;
  v_user_spent numeric;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'unauthorized';
  end if;

  select budget, status into v_budget, v_status
  from public.auctions
  where id = p_auction_id;

  if v_status is null then
    raise exception 'auction not found';
  end if;

  if v_status <> 'live' then
    raise exception 'auction is not live';
  end if;

  select coalesce(max(bid_amount), 0) into v_current_highest
  from public.auction_bids
  where auction_id = p_auction_id and player_id = p_player_id;

  if p_bid_amount <= v_current_highest then
    raise exception 'bid must be higher than current highest';
  end if;

  select coalesce(sum(winning_bid), 0) into v_user_spent
  from public.auction_rosters
  where auction_id = p_auction_id and user_id = v_user_id;

  if v_user_spent + p_bid_amount > v_budget then
    raise exception 'insufficient budget';
  end if;

  insert into public.auction_bids (auction_id, user_id, player_id, bid_amount)
  values (p_auction_id, v_user_id, p_player_id, p_bid_amount);
end;
$$;

grant execute on function public.submit_tournament_squad(uuid[], uuid, uuid) to authenticated;
grant execute on function public.submit_daily_squad(uuid, uuid[], uuid, uuid) to authenticated;
grant execute on function public.place_bid(uuid, uuid, numeric) to authenticated;
