// Shared date helpers for the week-based screens (dashboard, calendar, plans,
// fuel). Sessions are stored as UTC wall-clock times, so clock formatting is
// done in UTC to match what was scheduled regardless of device timezone.

/** Monday 00:00 (local) of the week containing `d`. */
export function startOfWeek(d: Date = new Date()): Date {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const dow = (date.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  date.setDate(date.getDate() - dow);
  return date;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Local calendar date as YYYY-MM-DD (for filtering `date` columns). */
export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Labels + day-of-month numbers + today's index for the current week. */
export function currentWeek() {
  const monday = startOfWeek();
  return {
    monday,
    labels: WEEKDAYS,
    dates: WEEKDAYS.map((_, i) => addDays(monday, i).getDate()),
    todayIndex: (new Date().getDay() + 6) % 7,
  };
}

/** Weekday index (Mon = 0) of an ISO timestamp, evaluated in UTC. */
export function weekdayIndexUTC(iso: string): number {
  return (new Date(iso).getUTCDay() + 6) % 7;
}

/** Weekday index (Mon = 0) of a YYYY-MM-DD date string. */
export function weekdayIndexOfDate(dateStr: string): number {
  return (new Date(`${dateStr}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** Format an ISO timestamp as a wall clock (UTC), e.g. { time: '6:30', ampm: 'AM' }. */
export function formatClockUTC(iso: string): { time: string; ampm: string } {
  const d = new Date(iso);
  let h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return { time: `${h}:${String(m).padStart(2, '0')}`, ampm };
}
