-- ============================================================================
-- 67coaching — supplemental seed: Jordan Blake (a second fully-loaded client)
--
-- Run AFTER seed.sql (Jordan must already exist in the roster). Idempotent:
-- re-running clears Jordan's program / nutrition / series and re-inserts them.
-- Attaches to the same coach as seed.sql (the first auth user).
-- ============================================================================

do $$
declare
  v_coach uuid;
  c_jordan uuid;
  v_prog uuid;
  d_mon uuid; d_tue uuid; d_thu uuid; d_fri uuid; d_sat uuid;
  v_nday uuid;
  m_break uuid; m_lunch uuid; m_dinner uuid; m_snack uuid;
begin
  select id into v_coach from auth.users order by created_at limit 1;
  if v_coach is null then
    raise exception 'No auth user found. Run seed.sql first.';
  end if;

  select id into c_jordan from public.clients where coach_id = v_coach and slug = 'jordan';
  if c_jordan is null then
    raise exception 'Jordan not found — run seed.sql first.';
  end if;

  -- Idempotency: clear Jordan's program / nutrition / series.
  delete from public.programs       where coach_id = v_coach and client_id = c_jordan;
  delete from public.nutrition_days where coach_id = v_coach and client_id = c_jordan;
  delete from public.bodyweight_logs where coach_id = v_coach and client_id = c_jordan;
  delete from public.volume_logs    where coach_id = v_coach and client_id = c_jordan;
  delete from public.prs            where coach_id = v_coach and client_id = c_jordan;

  -- Client-detail metrics for Jordan.
  update public.clients set
    phase = 'Week 3 of 8', since = 'Since May 2025',
    workouts_done = 14, workouts_total = 18, avg_session_min = 44, streak_days = 6
  where id = c_jordan;

  ---------------------------------------------------------------------------
  -- Program: Fat Loss · HIIT
  ---------------------------------------------------------------------------
  insert into public.programs (coach_id, client_id, name, phase, split)
  values (v_coach, c_jordan, 'Fat Loss · HIIT', 'Week 3 of 8', 'Full body / HIIT')
  returning id into v_prog;

  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Mon', 'HIIT · Circuit', false, 0) returning id into d_mon;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Tue', 'Steady Cardio', false, 1) returning id into d_tue;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Wed', 'Rest', true, 2);
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Thu', 'Strength · Full', false, 3) returning id into d_thu;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Fri', 'HIIT · Intervals', false, 4) returning id into d_fri;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Sat', 'Conditioning', false, 5) returning id into d_sat;
  insert into public.program_days (coach_id, program_id, weekday, focus, is_rest, sort)
  values (v_coach, v_prog, 'Sun', 'Rest', true, 6);

  insert into public.exercises (coach_id, program_day_id, name, muscle_group, sets, reps, load, sort) values
    (v_coach, d_mon, 'Kettlebell Swing',   'Full body', 5, '20',  '20 kg', 0),
    (v_coach, d_mon, 'Goblet Squat',       'Legs',      4, '15',  '24 kg', 1),
    (v_coach, d_mon, 'Push-up',            'Chest',     4, '15',  'BW',    2),
    (v_coach, d_mon, 'Mountain Climber',   'Core',      4, '30s', 'BW',    3),

    (v_coach, d_tue, 'Incline Treadmill Walk', 'Cardio', 1, '40min', '6%', 0),
    (v_coach, d_tue, 'Plank',                  'Core',   3, '60s',   'BW', 1),

    (v_coach, d_thu, 'Trap Bar Deadlift', 'Back',  4, '8',  '70 kg', 0),
    (v_coach, d_thu, 'DB Bench Press',    'Chest', 4, '10', '24 kg', 1),
    (v_coach, d_thu, 'Lat Pulldown',      'Back',  3, '12', '40 kg', 2),
    (v_coach, d_thu, 'Walking Lunge',     'Legs',  3, '12', '14 kg', 3),

    (v_coach, d_fri, 'Assault Bike Intervals', 'Cardio',    10, '20s', 'Max',   0),
    (v_coach, d_fri, 'Burpee',                 'Full body', 5,  '12',  'BW',    1),
    (v_coach, d_fri, 'Russian Twist',          'Core',      4,  '20',  '8 kg',  2),

    (v_coach, d_sat, 'Rowing Machine', 'Cardio',    1, '20min', 'mod',   0),
    (v_coach, d_sat, 'Farmer Carry',   'Full body', 4, '40m',   '24 kg', 1);

  ---------------------------------------------------------------------------
  -- Progress series
  ---------------------------------------------------------------------------
  insert into public.bodyweight_logs (coach_id, client_id, logged_on, kg)
  select v_coach, c_jordan, current_date - (9 - i) * 7, kg
  from (values (0,84.0),(1,83.6),(2,83.1),(3,82.7),(4,82.2),
               (5,81.8),(6,81.5),(7,81.1),(8,80.8),(9,80.5)) as t(i, kg);

  insert into public.volume_logs (coach_id, client_id, week_start, sets)
  select v_coach, c_jordan, current_date - (7 - i) * 7, sets
  from (values (0,64),(1,70),(2,76),(3,72),(4,80),(5,78),(6,84),(7,88)) as t(i, sets);

  insert into public.prs (coach_id, client_id, lift, value, delta) values
    (v_coach, c_jordan, 'Trap Bar Deadlift', '90 kg', '5'),
    (v_coach, c_jordan, 'DB Bench Press',    '28 kg', '2'),
    (v_coach, c_jordan, 'Plank',             '3:00',  '0:30');

  ---------------------------------------------------------------------------
  -- Nutrition — today
  ---------------------------------------------------------------------------
  insert into public.nutrition_days (coach_id, client_id, logged_on, kcal, kcal_target, adherence)
  values (v_coach, c_jordan, current_date, 1720, 1850, 84)
  returning id into v_nday;

  insert into public.nutrition_macros (coach_id, nutrition_day_id, name, value, target, unit, sort) values
    (v_coach, v_nday, 'Protein', 142, 160, 'g', 0),
    (v_coach, v_nday, 'Carbs',   150, 180, 'g', 1),
    (v_coach, v_nday, 'Fat',      48,  55, 'g', 2);

  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Breakfast', '8:00a', 420, 0) returning id into m_break;
  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Lunch', '1:00p', 560, 1) returning id into m_lunch;
  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Dinner', '7:30p', 540, 2) returning id into m_dinner;
  insert into public.meals (coach_id, nutrition_day_id, name, time_label, kcal, sort)
  values (v_coach, v_nday, 'Snack', '4:30p', 200, 3) returning id into m_snack;

  insert into public.meal_items (coach_id, meal_id, food, macros, sort) values
    (v_coach, m_break,  'Egg white omelette',   'P 34 · C 8 · F 12',  0),
    (v_coach, m_break,  'Berries & oats',       'P 6 · C 38 · F 5',   1),
    (v_coach, m_lunch,  'Turkey wrap',          'P 44 · C 48 · F 16', 0),
    (v_coach, m_lunch,  'Side salad',           'P 2 · C 7 · F 9',    1),
    (v_coach, m_dinner, 'Lean steak, 150g',     'P 42 · C 0 · F 20',  0),
    (v_coach, m_dinner, 'Quinoa & greens',      'P 8 · C 44 · F 6',   1),
    (v_coach, m_snack,  'Protein bar',          'P 20 · C 22 · F 7',  0);

  raise notice 'Jordan seed complete';
end;
$$;
