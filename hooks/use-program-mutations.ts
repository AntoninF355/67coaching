import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

async function coachId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not signed in');
  return data.user.id;
}

/** Append an exercise to a program day, then refresh the program. */
export function useAddExercise(clientId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { programDayId: string; name: string; group: string; sort: number }) => {
      const { error } = await supabase.from('exercises').insert({
        coach_id: await coachId(),
        program_day_id: vars.programDayId,
        name: vars.name,
        muscle_group: vars.group,
        sets: 3,
        reps: '10',
        load: '—',
        sort: vars.sort,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['program', clientId] }),
  });
}

/** Delete an exercise, then refresh the program. */
export function useRemoveExercise(clientId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (exerciseId: string) => {
      const { error } = await supabase.from('exercises').delete().eq('id', exerciseId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['program', clientId] }),
  });
}
