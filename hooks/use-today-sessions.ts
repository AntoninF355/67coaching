import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type TodaySession = {
  id: string;
  starts_at: string;
  type: string;
  status: 'done' | 'next' | 'soon';
  client: { name: string; initials: string; slug: string } | null;
};

/** Today's schedule (00:00–24:00 local), each joined to its client. */
export function useTodaySessions() {
  return useQuery({
    queryKey: ['sessions', 'today'],
    queryFn: async (): Promise<TodaySession[]> => {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      const { data, error } = await supabase
        .from('sessions')
        .select('id, starts_at, type, status, client:clients(name, initials, slug)')
        .gte('starts_at', start.toISOString())
        .lt('starts_at', end.toISOString())
        .order('starts_at');

      if (error) throw error;
      return (data ?? []) as TodaySession[];
    },
  });
}
