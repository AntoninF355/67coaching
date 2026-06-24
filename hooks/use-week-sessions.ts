import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type WeekSessions = {
  /** Sessions counted per weekday, Monday → Sunday. */
  values: number[];
  labels: string[];
  /** Index of today within the week (Mon = 0). */
  todayIndex: number;
  total: number;
};

const LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Monday 00:00 of the week containing `d` (local time). */
function startOfWeek(d: Date): Date {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const dow = (date.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  date.setDate(date.getDate() - dow);
  return date;
}

/** Sessions per weekday for the current week — drives the dashboard bar chart. */
export function useWeekSessions() {
  return useQuery({
    queryKey: ['sessions', 'week'],
    queryFn: async (): Promise<WeekSessions> => {
      const monday = startOfWeek(new Date());
      const nextMonday = new Date(monday);
      nextMonday.setDate(nextMonday.getDate() + 7);

      const { data, error } = await supabase
        .from('sessions')
        .select('starts_at')
        .gte('starts_at', monday.toISOString())
        .lt('starts_at', nextMonday.toISOString());

      if (error) throw error;

      const values = [0, 0, 0, 0, 0, 0, 0];
      for (const row of data ?? []) {
        const dow = (new Date(row.starts_at).getDay() + 6) % 7;
        values[dow] += 1;
      }

      return {
        values,
        labels: LABELS,
        todayIndex: (new Date().getDay() + 6) % 7,
        total: values.reduce((a, b) => a + b, 0),
      };
    },
  });
}
