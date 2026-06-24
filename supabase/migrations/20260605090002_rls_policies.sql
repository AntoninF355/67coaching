-- ============================================================================
-- 67coaching — Row-Level Security
--
-- Model: every coach-owned table carries `coach_id`. A coach may only touch
-- rows where `coach_id = auth.uid()`. We wrap auth.uid() in a scalar subquery
-- `(select auth.uid())` so Postgres evaluates it once per query (the pattern
-- Supabase recommends for RLS performance).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- profiles: a coach sees and edits only their own profile row.
-- (INSERT is handled by the auth trigger in 0003, which is SECURITY DEFINER,
--  but we still allow self-insert as a safety net.)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "profiles: select own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: insert own"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ----------------------------------------------------------------------------
-- exercise_library: global catalog — readable by any signed-in coach,
-- not writable from the client (seeded/maintained server-side).
-- ----------------------------------------------------------------------------
alter table public.exercise_library enable row level security;

create policy "exercise_library: read all"
  on public.exercise_library for select to authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- All coach-owned tables: full CRUD restricted to coach_id = auth.uid().
-- Generated in a loop to keep the policy definitions consistent.
-- ----------------------------------------------------------------------------
do $$
declare
  t text;
  owned_tables text[] := array[
    'clients', 'sessions', 'programs', 'program_days', 'exercises',
    'bodyweight_logs', 'volume_logs', 'prs',
    'nutrition_days', 'nutrition_macros', 'meals', 'meal_items',
    'attention'
  ];
begin
  foreach t in array owned_tables loop
    execute format('alter table public.%I enable row level security;', t);

    execute format($f$
      create policy "%1$s: select own" on public.%1$I
        for select to authenticated
        using (coach_id = (select auth.uid()));
    $f$, t);

    execute format($f$
      create policy "%1$s: insert own" on public.%1$I
        for insert to authenticated
        with check (coach_id = (select auth.uid()));
    $f$, t);

    execute format($f$
      create policy "%1$s: update own" on public.%1$I
        for update to authenticated
        using (coach_id = (select auth.uid()))
        with check (coach_id = (select auth.uid()));
    $f$, t);

    execute format($f$
      create policy "%1$s: delete own" on public.%1$I
        for delete to authenticated
        using (coach_id = (select auth.uid()));
    $f$, t);
  end loop;
end;
$$;
