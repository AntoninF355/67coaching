import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

async function coachId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not signed in');
  return data.user.id;
}

/**
 * Book a session. `date` is a local YYYY-MM-DD and `time` a 24h "HH:MM"; we
 * store them as a UTC wall-clock timestamp so the UI (which formats in UTC)
 * shows exactly what was picked, the same convention the seed data uses.
 */
export function useCreateSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { clientId: string; date: string; time: string; type: string }) => {
      const { error } = await supabase.from('sessions').insert({
        coach_id: await coachId(),
        client_id: vars.clientId,
        starts_at: `${vars.date}T${vars.time}:00.000Z`,
        type: vars.type.trim(),
        status: 'soon',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['schedule', 'week'] });
      qc.invalidateQueries({ queryKey: ['sessions', 'today'] });
      qc.invalidateQueries({ queryKey: ['sessions', 'week'] });
    },
  });
}
