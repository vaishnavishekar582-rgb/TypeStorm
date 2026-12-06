-- ============================================================================
-- TypeStorm Global Championship – Supabase PostgreSQL Schema & RLS Security
-- Run this entire script inside your Supabase Project -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Player Profiles (unique usernames + avatar customization)
create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    username text not null check (char_length(trim(username)) between 2 and 24),
    avatar_id text not null default 'supercar',
    avatar_color text not null default '#00F0FF',
    created_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_uidx
    on public.profiles (lower(trim(username)));

-- 2. All Completed Race Results (drives Personal Stats & Improvement Graph)
create table if not exists public.race_results (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    category text not null check (category in ('timed', 'free')),
    duration_seconds integer not null check (
        (category = 'timed' and duration_seconds in (30, 60, 90, 120))
        or (category = 'free' and duration_seconds = 0)
    ),
    vehicle_id text not null default 'supercar',
    wpm integer not null check (wpm >= 0 and wpm <= 350),
    accuracy numeric(5, 1) not null check (accuracy >= 0 and accuracy <= 100),
    time_taken_seconds integer not null check (time_taken_seconds >= 0),
    qualifying boolean generated always as (accuracy >= 90.0 and wpm > 0) stored,
    achieved_at timestamptz not null default now()
);

create index if not exists race_results_user_time_idx
    on public.race_results (user_id, achieved_at desc);

-- 3. Personal Bests Per Category & Global Championship (strict >= 90% accuracy)
-- Buckets: 'global', 'timed_30', 'timed_60', 'timed_90', 'timed_120', 'free'
create table if not exists public.personal_bests (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    bucket text not null check (
        bucket in ('global', 'timed_30', 'timed_60', 'timed_90', 'timed_120', 'free')
    ),
    best_wpm integer not null check (best_wpm > 0 and best_wpm <= 350),
    best_accuracy numeric(5, 1) not null check (best_accuracy >= 90.0 and best_accuracy <= 100),
    time_taken_seconds integer not null check (time_taken_seconds >= 0),
    vehicle_id text not null default 'supercar',
    achieved_at timestamptz not null default now(),
    unique (user_id, bucket)
);

create index if not exists personal_bests_ranking_idx
    on public.personal_bests (bucket, best_wpm desc, best_accuracy desc, achieved_at asc);

-- 4. Public Leaderboard View joining personal_bests with profile username/avatar
create or replace view public.leaderboard_rankings as
select
    pb.id,
    pb.user_id,
    pb.bucket,
    p.username,
    p.avatar_id,
    p.avatar_color,
    pb.best_wpm,
    pb.best_accuracy,
    pb.time_taken_seconds,
    pb.vehicle_id,
    pb.achieved_at
from public.personal_bests pb
join public.profiles p on p.id = pb.user_id;

-- Grant read access on the public view
grant select on public.leaderboard_rankings to anon, authenticated;

-- 5. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.race_results enable row level security;
alter table public.personal_bests enable row level security;

-- Profiles policies: public read, owner insert/update only
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
    on public.profiles for select
    using (true);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
    on public.profiles for insert
    with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
    on public.profiles for update
    using (auth.uid() = id)
    with check (auth.uid() = id);

-- Race results policies: public read for stats/history; direct client writes blocked (use RPC)
drop policy if exists "Race results are viewable by everyone" on public.race_results;
create policy "Race results are viewable by everyone"
    on public.race_results for select
    using (true);

-- Personal bests policies: public read for global rankings; direct client writes blocked (use RPC)
drop policy if exists "Personal bests are viewable by everyone" on public.personal_bests;
create policy "Personal bests are viewable by everyone"
    on public.personal_bests for select
    using (true);

-- 6. Secure RPC Function for Submitting a Race & Updating Personal Bests + Ranks
create or replace function public.submit_race_score(
    p_category text,
    p_duration_seconds integer,
    p_vehicle_id text,
    p_wpm integer,
    p_accuracy numeric,
    p_time_taken_seconds integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
    v_uid uuid := auth.uid();
    v_bucket text;
    v_qualifying boolean := false;
    v_existing_cat public.personal_bests%rowtype;
    v_existing_global public.personal_bests%rowtype;
    v_is_new_cat_pb boolean := false;
    v_is_new_global_pb boolean := false;
    v_global_rank integer := null;
    v_cat_rank integer := null;
    v_now timestamptz := now();
begin
    if v_uid is null then
        raise exception 'Authentication required to submit global race scores.';
    end if;

    if not exists (select 1 from public.profiles where id = v_uid) then
        raise exception 'Racer profile not found for current user.';
    end if;

    if p_category = 'timed' then
        if p_duration_seconds not in (30, 60, 90, 120) then
            raise exception 'Invalid timed challenge duration.';
        end if;
        v_bucket := 'timed_' || p_duration_seconds::text;
    elsif p_category = 'free' then
        p_duration_seconds := 0;
        v_bucket := 'free';
    else
        raise exception 'Invalid race category.';
    end if;

    insert into public.race_results (
        user_id, category, duration_seconds, vehicle_id, wpm, accuracy, time_taken_seconds, achieved_at
    ) values (
        v_uid, p_category, p_duration_seconds, coalesce(nullif(trim(p_vehicle_id), ''), 'supercar'),
        p_wpm, round(p_accuracy, 1), p_time_taken_seconds, v_now
    );

    v_qualifying := (round(p_accuracy, 1) >= 90.0 and p_wpm > 0);

    if v_qualifying then
        -- Update Category Personal Best (Timed 30/60/90/120 or Free Practice)
        select * into v_existing_cat
        from public.personal_bests
        where user_id = v_uid and bucket = v_bucket;

        if not found then
            insert into public.personal_bests (
                user_id, bucket, best_wpm, best_accuracy, time_taken_seconds, vehicle_id, achieved_at
            ) values (
                v_uid, v_bucket, p_wpm, round(p_accuracy, 1), p_time_taken_seconds,
                coalesce(nullif(trim(p_vehicle_id), ''), 'supercar'), v_now
            );
            v_is_new_cat_pb := true;
        elsif p_wpm > v_existing_cat.best_wpm
           or (p_wpm = v_existing_cat.best_wpm and round(p_accuracy, 1) > v_existing_cat.best_accuracy) then
            update public.personal_bests
            set best_wpm = p_wpm,
                best_accuracy = round(p_accuracy, 1),
                time_taken_seconds = p_time_taken_seconds,
                vehicle_id = coalesce(nullif(trim(p_vehicle_id), ''), 'supercar'),
                achieved_at = v_now
            where id = v_existing_cat.id;
            v_is_new_cat_pb := true;
        end if;

        -- Update Global Championship Personal Best (best qualifying Timed score)
        if p_category = 'timed' then
            select * into v_existing_global
            from public.personal_bests
            where user_id = v_uid and bucket = 'global';

            if not found then
                insert into public.personal_bests (
                    user_id, bucket, best_wpm, best_accuracy, time_taken_seconds, vehicle_id, achieved_at
                ) values (
                    v_uid, 'global', p_wpm, round(p_accuracy, 1), p_time_taken_seconds,
                    coalesce(nullif(trim(p_vehicle_id), ''), 'supercar'), v_now
                );
                v_is_new_global_pb := true;
            elsif p_wpm > v_existing_global.best_wpm
               or (p_wpm = v_existing_global.best_wpm and round(p_accuracy, 1) > v_existing_global.best_accuracy) then
                update public.personal_bests
                set best_wpm = p_wpm,
                    best_accuracy = round(p_accuracy, 1),
                    time_taken_seconds = p_time_taken_seconds,
                    vehicle_id = coalesce(nullif(trim(p_vehicle_id), ''), 'supercar'),
                    achieved_at = v_now
                where id = v_existing_global.id;
                v_is_new_global_pb := true;
            end if;
        end if;
    end if;

    -- Compute Category Rank (if player has a qualifying PB in v_bucket)
    select ranked.pos into v_cat_rank
    from (
        select user_id,
               row_number() over (order by best_wpm desc, best_accuracy desc, achieved_at asc) as pos
        from public.personal_bests
        where bucket = v_bucket
    ) ranked
    where ranked.user_id = v_uid;

    -- Compute Global Championship Rank
    select ranked.pos into v_global_rank
    from (
        select user_id,
               row_number() over (order by best_wpm desc, best_accuracy desc, achieved_at asc) as pos
        from public.personal_bests
        where bucket = 'global'
    ) ranked
    where ranked.user_id = v_uid;

    return jsonb_build_object(
        'qualifying', v_qualifying,
        'bucket', v_bucket,
        'is_new_category_pb', v_is_new_cat_pb,
        'is_new_global_pb', v_is_new_global_pb,
        'category_rank', v_cat_rank,
        'global_rank', v_global_rank
    );
end;
$$;

grant execute on function public.submit_race_score(text, integer, text, integer, numeric, integer) to authenticated;

-- 7. Helper RPC to check username uniqueness before signup
create or replace function public.is_username_available(p_username text)
returns boolean
language sql
security definer
set search_path = public
as $$
    select not exists (
        select 1 from public.profiles where lower(trim(username)) = lower(trim(p_username))
    );
$$;

grant execute on function public.is_username_available(text) to anon, authenticated;

-- 8. Enable Realtime for live global leaderboard synchronization
do $$
begin
    if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'personal_bests'
    ) then
        alter publication supabase_realtime add table public.personal_bests;
    end if;
exception when undefined_object then
    null;
end $$;
