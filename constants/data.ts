import { Colors } from './theme';

export type SessionStatus = 'done' | 'next' | 'soon';
export type ClientStatus = 'on' | 'review' | 'new' | 'attention';

export const DATA = {
  coach: { name: 'Alex Moreau', initials: 'AM' },
  today: 'Thursday, June 4',
  stats: { activeClients: 24, sessionsToday: 5, pendingCheckins: 3 },
  schedule: [
    { time: '6:30',  ampm: 'AM', client: 'Maya Chen',    type: 'Strength · Upper',  status: 'done', init: 'MC' },
    { time: '8:00',  ampm: 'AM', client: 'Jordan Blake',  type: 'HIIT Conditioning', status: 'next', init: 'JB' },
    { time: '12:15', ampm: 'PM', client: 'Sam Rivera',    type: '6-week Assessment', status: 'soon', init: 'SR' },
    { time: '5:30',  ampm: 'PM', client: 'Priya Nadar',   type: 'Mobility & Core',   status: 'soon', init: 'PN' },
    { time: '7:00',  ampm: 'PM', client: 'Theo Park',     type: 'Strength · Lower',  status: 'soon', init: 'TP' },
  ] as Array<{ time: string; ampm: string; client: string; type: string; status: SessionStatus; init: string }>,
  attention: [
    { who: 'Liam Foster', what: 'Missed 2 workouts',       tag: 'Program' },
    { who: 'Ava Russo',   what: 'Nutrition log to review', tag: 'Nutrition' },
    { who: 'Noah Kim',    what: 'Check-in overdue',        tag: 'Check-in' },
  ],
  week: [12, 9, 14, 11, 16, 7, 4],
  weekLabels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],

  // ── Roster ──────────────────────────────────────────────────
  clients: [
    { id: 'maya',   name: 'Maya Chen',    init: 'MC', program: 'Hypertrophy Base', adherence: 86, status: 'on',        next: 'Today 6:30a' },
    { id: 'priya',  name: 'Priya Nadar',  init: 'PN', program: 'Mobility Reset',    adherence: 94, status: 'on',        next: 'Today 5:30p' },
    { id: 'theo',   name: 'Theo Park',    init: 'TP', program: 'Strength 5×5',      adherence: 88, status: 'on',        next: 'Today 7:00p' },
    { id: 'jordan', name: 'Jordan Blake', init: 'JB', program: 'Fat Loss · HIIT',   adherence: 72, status: 'on',        next: 'Today 8:00a' },
    { id: 'ava',    name: 'Ava Russo',    init: 'AR', program: 'Fat Loss · HIIT',   adherence: 79, status: 'review',    next: 'Fri 9:00a' },
    { id: 'sam',    name: 'Sam Rivera',   init: 'SR', program: 'Onboarding',        adherence: 64, status: 'new',       next: 'Today 12:15p' },
    { id: 'noah',   name: 'Noah Kim',     init: 'NK', program: 'Strength 5×5',      adherence: 58, status: 'attention', next: 'Mon 6:00p' },
    { id: 'liam',   name: 'Liam Foster',  init: 'LF', program: 'Hypertrophy Base',  adherence: 41, status: 'attention', next: 'Wed 7:00a' },
  ] as Array<{ id: string; name: string; init: string; program: string; adherence: number; status: ClientStatus; next: string }>,
  statusMeta: {
    on:        { label: 'On track',  tone: 'good' },
    review:    { label: 'To review', tone: 'warn' },
    new:       { label: 'New',       tone: 'info' },
    attention: { label: 'Needs help', tone: 'bad' },
  } as Record<ClientStatus, { label: string; tone: 'good' | 'warn' | 'info' | 'bad' }>,

  // ── Client detail (Maya Chen baseline) ──────────────────────
  client: {
    phase: 'Week 6 of 12', since: 'Since Apr 2025',
    metrics: [
      { label: 'Workouts',    value: '18', unit: '/ 21' },
      { label: 'Avg session', value: '52', unit: 'min' },
      { label: 'Streak',      value: '12', unit: 'days' },
    ],
    weight: [72.0, 71.6, 71.1, 70.8, 70.2, 69.9, 69.4, 69.0, 68.7, 68.4],
    weightStart: '72.0', weightNow: '68.4', weightDelta: '−3.6 kg',
    volume: [82, 96, 104, 98, 112, 120, 116, 128],
    prs: [
      { lift: 'Back Squat',  val: '80 kg',   delta: '5' },
      { lift: 'Deadlift',    val: '100 kg',  delta: '7.5' },
      { lift: 'Bench Press', val: '52.5 kg', delta: '2.5' },
    ],
  },

  // ── Program builder ─────────────────────────────────────────
  program: {
    name: 'Hypertrophy Base', phase: 'Week 6 of 12', client: 'Maya Chen', split: 'Upper / Lower',
    days: [
      { day: 'Mon', focus: 'Upper · Push', rest: false, exercises: [
        { name: 'Barbell Bench Press', group: 'Chest',     sets: 4, reps: '6–8',   load: '60 kg' },
        { name: 'Incline DB Press',    group: 'Chest',     sets: 3, reps: '8–10',  load: '22 kg' },
        { name: 'Overhead Press',      group: 'Shoulders', sets: 4, reps: '6–8',   load: '35 kg' },
        { name: 'Cable Fly',           group: 'Chest',     sets: 3, reps: '12–15', load: '15 kg' },
        { name: 'Triceps Pushdown',    group: 'Arms',      sets: 3, reps: '12',    load: '25 kg' },
      ] },
      { day: 'Tue', focus: 'Lower · Quad', rest: false, exercises: [
        { name: 'Back Squat',    group: 'Legs', sets: 4, reps: '5',     load: '80 kg' },
        { name: 'Leg Press',     group: 'Legs', sets: 3, reps: '10–12', load: '160 kg' },
        { name: 'Walking Lunge', group: 'Legs', sets: 3, reps: '12',    load: '16 kg' },
        { name: 'Leg Extension', group: 'Legs', sets: 3, reps: '15',    load: '40 kg' },
      ] },
      { day: 'Wed', focus: 'Mobility', rest: true, exercises: [] },
      { day: 'Thu', focus: 'Upper · Pull', rest: false, exercises: [
        { name: 'Pull-up',      group: 'Back',      sets: 4, reps: '6–8',   load: 'BW' },
        { name: 'Barbell Row',  group: 'Back',      sets: 4, reps: '8',     load: '55 kg' },
        { name: 'Lat Pulldown', group: 'Back',      sets: 3, reps: '10–12', load: '45 kg' },
        { name: 'Face Pull',    group: 'Shoulders', sets: 3, reps: '15',    load: '20 kg' },
        { name: 'Bicep Curl',   group: 'Arms',      sets: 3, reps: '12',    load: '14 kg' },
      ] },
      { day: 'Fri', focus: 'Lower · Posterior', rest: false, exercises: [
        { name: 'Romanian Deadlift',   group: 'Legs', sets: 4, reps: '6–8', load: '90 kg' },
        { name: 'Hip Thrust',          group: 'Legs', sets: 3, reps: '10',  load: '70 kg' },
        { name: 'Seated Ham Curl',     group: 'Legs', sets: 3, reps: '12',  load: '35 kg' },
        { name: 'Standing Calf Raise', group: 'Legs', sets: 4, reps: '15',  load: '50 kg' },
      ] },
      { day: 'Sat', focus: 'Conditioning', rest: false, exercises: [
        { name: 'Assault Bike Intervals', group: 'Cardio',    sets: 8, reps: '20s', load: 'Max' },
        { name: 'Kettlebell Swing',       group: 'Full body', sets: 4, reps: '15',  load: '24 kg' },
      ] },
      { day: 'Sun', focus: 'Rest', rest: true, exercises: [] },
    ] as Array<{ day: string; focus: string; rest: boolean; exercises: Array<{ name: string; group: string; sets: number; reps: string; load: string }> }>,
  },
  exerciseLibrary: [
    { name: 'Front Squat', group: 'Legs' }, { name: 'Deadlift', group: 'Back' },
    { name: 'Dumbbell Row', group: 'Back' }, { name: 'Arnold Press', group: 'Shoulders' },
    { name: 'Lateral Raise', group: 'Shoulders' }, { name: 'Hammer Curl', group: 'Arms' },
    { name: 'Skull Crusher', group: 'Arms' }, { name: 'Bulgarian Split Squat', group: 'Legs' },
    { name: 'Chest Press Machine', group: 'Chest' }, { name: 'Hanging Leg Raise', group: 'Core' },
    { name: 'Plank', group: 'Core' }, { name: 'Cable Crunch', group: 'Core' },
    { name: 'Goblet Squat', group: 'Legs' }, { name: 'Pendlay Row', group: 'Back' },
  ],

  // ── Nutrition ───────────────────────────────────────────────
  nutrition: {
    kcal: 1980, kcalTarget: 2050,
    macros: [
      { key: 'Protein', val: 132, target: 150, unit: 'g', color: Colors.forest },
      { key: 'Carbs',   val: 198, target: 230, unit: 'g', color: '#17513c' },
      { key: 'Fat',     val: 58,  target: 65,  unit: 'g', color: '#9ec46b' },
    ],
    week: [88, 92, 85, 94, 91, 76, 90],
    adherence: 91,
    meals: [
      { name: 'Breakfast', time: '7:30a', kcal: 480, items: [
        { f: 'Greek yogurt + berries', m: 'P 32 · C 28 · F 9' },
        { f: 'Rolled oats, 60g', m: 'P 9 · C 40 · F 6' },
      ] },
      { name: 'Lunch', time: '12:30p', kcal: 620, items: [
        { f: 'Chicken & rice bowl', m: 'P 48 · C 62 · F 14' },
        { f: 'Mixed greens + olive oil', m: 'P 3 · C 6 · F 11' },
      ] },
      { name: 'Dinner', time: '7:00p', kcal: 640, items: [
        { f: 'Salmon fillet, 180g', m: 'P 38 · C 0 · F 22' },
        { f: 'Sweet potato + broccoli', m: 'P 6 · C 52 · F 2' },
      ] },
      { name: 'Snack', time: '4:00p', kcal: 240, items: [
        { f: 'Whey shake', m: 'P 30 · C 6 · F 3' },
        { f: 'Apple', m: 'P 0 · C 22 · F 0' },
      ] },
    ],
  },

  // ── Calendar ────────────────────────────────────────────────
  weekDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  weekDates: [1, 2, 3, 4, 5, 6, 7],
  todayIndex: 3,
};

// Map a client display name to its roster id (for schedule/calendar links).
export const nameToId: Record<string, string> = Object.fromEntries(
  DATA.clients.map((c) => [c.name, c.id])
);
