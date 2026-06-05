-- ============================================================================
-- 67coaching — demo seed (Phase 2)
--
-- Loads the original `constants/data.ts` DATA object into the database so the
-- app looks identical to the static design on first run.
--
-- HOW TO RUN:
--   1. Make sure a coach account exists (Dashboard → Authentication → Add user,
--      or sign up in the app once Phase 4 lands).
--   2. Run this whole file in the SQL Editor (or `psql`). It is idempotent:
--      re-running wipes this coach's demo data and re-inserts it.
--
-- It attaches everything to the FIRST auth user. If you have multiple users and
-- want a specific one, replace the `select ... limit 1` below with that user id.
-- ============================================================================

do $$
declare
  v_coach uuid;
  c_maya uuid; c_priya uuid; c_theo uuid; c_jordan uuid;
  c_ava uuid; c_sam uuid; c_noah uuid; c_liam uuid;
  v_prog uuid;
  d_mon uuid; d_tue uuid; d_thu uuid; d_fri uuid; d_sat uuid;
  v_nday uuid;
  m_break uuid; m_lunch uuid; m_dinner uuid; m_snack uuid;
begin
  ---------------------------------------------------------------------------
  -- Resolve the coach
  ---------------------------------------------------------------------------
  select id into v_coach from auth.users order by created_at limit 1;
  if v_coach is null then
    raise exception
      'No auth user found. Create a coach account first (Dashboard -> Authentication -> Add user), then re-run this seed.';
  end if;

  update public.profiles set name = 'Alex Moreau', initials = 'AM' where id = v_coach;

  ---------------------------------------------------------------------------
  -- Idempotency: clear this coach's existing demo data.
  -- Deleting clients cascades to sessions / nutrition / logs / prs / attention.
  ---------------------------------------------------------------------------
  delete from public.programs  where coach_id = v_coach;
  delete from public.clients   where coach_id = v_coach;
  delete from public.attention where coach_id = v_coach;

  ---------------------------------------------------------------------------
  -- Roster (DATA.clients). Maya carries the full client-detail metrics.
  ---------------------------------------------------------------------------
  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label,
                              phase, since, workouts_done, workouts_total, avg_session_min, streak_days)
  values (v_coach, 'maya', 'Maya Chen', 'MC', 'Hypertrophy Base', 86, 'on', 'Today 6:30a',
          'Week 6 of 12', 'Since Apr 2025', 18, 21, 52, 12)
  returning id into c_maya;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'priya', 'Priya Nadar', 'PN', 'Mobility Reset', 94, 'on', 'Today 5:30p')
  returning id into c_priya;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'theo', 'Theo Park', 'TP', 'Strength 5×5', 88, 'on', 'Today 7:00p')
  returning id into c_theo;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'jordan', 'Jordan Blake', 'JB', 'Fat Loss · HIIT', 72, 'on', 'Today 8:00a')
  returning id into c_jordan;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'ava', 'Ava Russo', 'AR', 'Fat Loss · HIIT', 79, 'review', 'Fri 9:00a')
  returning id into c_ava;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'sam', 'Sam Rivera', 'SR', 'Onboarding', 64, 'new', 'Today 12:15p')
  returning id into c_sam;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'noah', 'Noah Kim', 'NK', 'Strength 5×5', 58, 'attention', 'Mon 6:00p')
  returning id into c_noah;

  insert into public.clients (coach_id, slug, name, initials, program_label, adherence, status, next_label)
  values (v_coach, 'liam', 'Liam Foster', 'LF', 'Hypertrophy Base', 41, 'attention', 'Wed 7:00a')
  returning id into c_liam;

  ---------------------------------------------------------------------------
  -- Today's schedule (DATA.schedule) — anchored to the current date so the
  -- dashboard "today's lineup" stays meaningful.
  ---------------------------------------------------------------------------
  insert into public.sessions (coach_id, client_id, starts_at, type, status) values
    (v_coach, c_maya,   (current_date + time '06:30')::timestamptz, 'Strength · Upper',  'done'),
    (v_coach, c_jordan, (current_date + time '08:00')::timestamptz, 'HIIT Conditioning', 'next'),
    (v_coach, c_sam,    (current_date + time '12:15')::timestamptz, '6-week Assessment', 'soon'),
    (v_coach, c_priya,  (current_date + time '17:30')::timestamptz, 'Mobility & Core',   'soon'),
    (v_coach, c_theo,   (current_date + time '19:00')::timestamptz, 'Strength · Lower',  'soon');

  ---------------------------------------------------------------------------
  -- Program builder (DATA.program) — Maya's Hypertrophy Base
  ---------------------------------------------------------------------------
  insert into public.programs (coach_id, client_id, name, phase, split)
  values (v_coach, c_maya, 'Hypertrophy Base', 'Week 6 of 12', 'Upper / Lower')
  returning id into v_prog;

  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Mon', 'Upper · Push', false, 0) returning id into d_mon;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Tue', 'Lower · Quad', false, 1) returning id into d_tue;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Wed', 'Mobility', true, 2);
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Thu', 'Upper · Pull', false, 3) returning id into d_thu;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Fri', 'Lower · Posterior', false, 4) returning id into d_fri;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Sat', 'Conditioning', false, 5) returning id into d_sat;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Sun', 'Rest', true, 6);

  insert into public.exercises (coach_id, program_day_id, name, muscle_group, sets, reps, load, sort) values
    (v_coach, d_mon, 'Barbell Bench Press', 'Chest',     4, '6–8',   '60 kg', 0),
    (v_coach, d_mon, 'Incline DB Press',    'Chest',     3, '8–10',  '22 kg', 1),
    (v_coach, d_mon, 'Overhead Press',      'Shoulders', 4, '6–8',   '35 kg', 2),
    (v_coach, d_mon, 'Cable Fly',           'Chest',     3, '12–15', '15 kg', 3),
    (v_coach, d_mon, 'Triceps Pushdown',    'Arms',      3, '12',    '25 kg', 4),

    (v_coach, d_tue, 'Back Squat',    'Legs', 4, '5',     '80 kg',  0),
    (v_coach, d_tue, 'Leg Press',     'Legs', 3, '10–12', '160 kg', 1),
    (v_coach, d_tue, 'Walking Lunge', 'Legs', 3, '12',    '16 kg',  2),
    (v_coach, d_tue, 'Leg Extension', 'Legs', 3, '15',    '40 kg',  3),

    (v_coach, d_thu, 'Pull-up',      'Back',      4, '6–8',   'BW',    0),
    (v_coach, d_thu, 'Barbell Row',  'Back',      4, '8',     '55 kg', 1),
    (v_coach, d_thu, 'Lat Pulldown', 'Back',      3, '10–12', '45 kg', 2),
    (v_coach, d_thu, 'Face Pull',    'Shoulders', 3, '15',    '20 kg', 3),
    (v_coach, d_thu, 'Bicep Curl',   'Arms',      3, '12',    '14 kg', 4),

    (v_coach, d_fri, 'Romanian Deadlift',   'Legs', 4, '6–8', '90 kg', 0),
    (v_coach, d_fri, 'Hip Thrust',          'Legs', 3, '10',  '70 kg', 1),
    (v_coach, d_fri, 'Seated Ham Curl',     'Legs', 3, '12',  '35 kg', 2),
    (v_coach, d_fri, 'Standing Calf Raise', 'Legs', 4, '15',  '50 kg', 3),

    (v_coach, d_sat, 'Assault Bike Intervals', 'Cardio',    8, '20s', 'Max',   0),
    (v_coach, d_sat, 'Kettlebell Swing',       'Full body', 4, '15',  '24 kg', 1);

  ---------------------------------------------------------------------------
  -- Maya progress series (DATA.client.weight / volume / prs)
  ---------------------------------------------------------------------------
  -- Bodyweight: 10 weekly points, most recent = today.
  insert into public.bodyweight_logs (coach_id, client_id, logged_on, kg)
  select v_coach, c_maya, current_date - (9 - i) * 7, kg
  from (values (0,72.0),(1,71.6),(2,71.1),(3,70.8),(4,70.2),
               (5,69.9),(6,69.4),(7,69.0),(8,68.7),(9,68.4)) as t(i, kg);

  -- Weekly volume: 8 weekly points, most recent = this week.
  insert into public.volume_logs (coach_id, client_id, week_start, sets)
  select v_coach, c_maya, current_date - (7 - i) * 7, sets
  from (values (0,82),(1,96),(2,104),(3,98),(4,112),(5,120),(6,116),(7,128)) as t(i, sets);

  insert into public.prs (coach_id, client_id, lift, value, delta) values
    (v_coach, c_maya, 'Back Squat',  '80 kg',   '5'),
    (v_coach, c_maya, 'Deadlift',    '100 kg',  '7.5'),
    (v_coach, c_maya, 'Bench Press', '52.5 kg', '2.5');

  ---------------------------------------------------------------------------
  -- Nutrition (DATA.nutrition) — Maya, today
  ---------------------------------------------------------------------------
  insert into public.nutrition_days (coach_id, client_id, logged_on, kcal, kcal_target, adherence)
  values (v_coach, c_maya, current_date, 1980, 2050, 91)
  returning id into v_nday;

  insert into public.nutrition_macros (coach_id, nutrition_day_id, name, value, target, unit, sort) values
    (v_coach, v_nday, 'Protein', 132, 150, 'g', 0),
    (v_coach, v_nday, 'Carbs',   198, 230, 'g', 1),
    (v_coach, v_nday, 'Fat',      58,  65, 'g', 2);

  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Breakfast', '7:30a', 480, 0) returning id into m_break;
  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Lunch', '12:30p', 620, 1) returning id into m_lunch;
  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Dinner', '7:00p', 640, 2) returning id into m_dinner;
  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Snack', '4:00p', 240, 3) returning id into m_snack;

  insert into public.meal_items (coach_id, meal_id, food, macros, sort) values
    (v_coach, m_break,  'Greek yogurt + berries',    'P 32 · C 28 · F 9',  0),
    (v_coach, m_break,  'Rolled oats, 60g',          'P 9 · C 40 · F 6',   1),
    (v_coach, m_lunch,  'Chicken & rice bowl',       'P 48 · C 62 · F 14', 0),
    (v_coach, m_lunch,  'Mixed greens + olive oil',  'P 3 · C 6 · F 11',   1),
    (v_coach, m_dinner, 'Salmon fillet, 180g',       'P 38 · C 0 · F 22',  0),
    (v_coach, m_dinner, 'Sweet potato + broccoli',   'P 6 · C 52 · F 2',   1),
    (v_coach, m_snack,  'Whey shake',                'P 30 · C 6 · F 3',   0),
    (v_coach, m_snack,  'Apple',                     'P 0 · C 22 · F 0',   1);

  ---------------------------------------------------------------------------
  -- "Needs you" flags (DATA.attention)
  ---------------------------------------------------------------------------
  insert into public.attention (coach_id, client_id, what, tag) values
    (v_coach, c_liam, 'Missed 2 workouts',       'Program'),
    (v_coach, c_ava,  'Nutrition log to review', 'Nutrition'),
    (v_coach, c_noah, 'Check-in overdue',        'Check-in');

  raise notice 'Seed complete for coach %', v_coach;
end;
$$;
