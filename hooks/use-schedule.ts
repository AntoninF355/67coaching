import { useQuery } from '@tanstack/react-query';

import { addDays, startOfWeek, weekdayIndexUTC } from '@/lib/datetime';
import { supabase } from '@/lib/supabase';

export type ScheduleSession = {
  id: string;
  starts_at: string;
  type: string;
  status: 'done' | 'next' | 'soon';
  client: { name: string; initials: string; slug: string } | null;
};

export type WeekSchedule = {
  /** Sessions keyed by weekday index (Mon = 0), each ordered by time. */
  byDay: Record<number, ScheduleSession[]>;
  monthLabel: string;
};

/** Current week's sessions grouped by weekday — drives the calendar screen. */
export function useWeekSchedule() {
  return useQuery({
    queryKey: ['schedule', 'week'],
    queryFn: async (): Promise<WeekSchedule> => {
      const monday = startOfWeek();
      const { data, error } = await supabase
        .from('sessions')
        .select('id, starts_at, type, status, client:clients(name, initials, slug)')
        .gte('starts_at', monday.toISOString())
        .lt('starts_at', addDays(monday, 7).toISOString())
        .order('starts_at');
      if (error) throw error;

      const byDay: Record<number, ScheduleSession[]> = {};
      for (const row of (data ?? []) as ScheduleSession[]) {
        const idx = weekdayIndexUTC(row.starts_at);
        (byDay[idx] ??= []).push(row);
      }

      return {
        byDay,
        monthLabel: monday
          .toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
          .toUpperCase(),
      };
    },
  });
}
