-- ============================================================================
-- 67coaching — auth trigger + global library seed
-- ============================================================================

-- ----------------------------------------------------------------------------
-- When a new auth user signs up, create their public.profiles row.
-- `name` / `initials` are read from the sign-up metadata when provided
-- (supabase.auth.signUp({ options: { data: { name, initials } } })).
-- SECURITY DEFINER so it can insert regardless of the caller's RLS context.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, initials)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'initials', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Global exercise library (DATA.exerciseLibrary). Safe to re-run.
-- ----------------------------------------------------------------------------
insert into public.exercise_library (name, muscle_group) values
  ('Front Squat',            'Legs'),
  ('Deadlift',               'Back'),
  ('Dumbbell Row',           'Back'),
  ('Arnold Press',           'Shoulders'),
  ('Lateral Raise',          'Shoulders'),
  ('Hammer Curl',            'Arms'),
  ('Skull Crusher',          'Arms'),
  ('Bulgarian Split Squat',  'Legs'),
  ('Chest Press Machine',    'Chest'),
  ('Hanging Leg Raise',      'Core'),
  ('Plank',                  'Core'),
  ('Cable Crunch',           'Core'),
  ('Goblet Squat',           'Legs'),
  ('Pendlay Row',            'Back')
on conflict (name) do nothing;
