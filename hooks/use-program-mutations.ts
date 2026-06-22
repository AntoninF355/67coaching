import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

async function coachId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not signed in');
  return data.user.id;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Create a program (plus its 7 weekday slots) for a client with none. */
export function useCreateProgram(clientId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { name: string; split: string }) => {
      const coach = await coachId();
      const { data: prog, error } = await supabase
        .from('programs')
        .insert({
          coach_id: coach,
          client_id: clientId!,
          name: vars.name.trim(),
          split: vars.split.trim() || null,
        })
        .select('id')
        .single();
      if (error) throw error;

      const { error: daysErr } = await supabase.from('program_days').insert(
        WEEKDAYS.map((weekday, sort) => ({
          coach_id: coach,
          program_id: prog.id,
          weekday,
          focus: 'Session',
          is_rest: false,
          sort,
        })),
      );
      if (daysErr) throw daysErr;

      // Reflect the program name on the roster card.
      await supabase.from('clients').update({ program_label: vars.name.trim() }).eq('id', clientId!);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['program', clientId] });
      qc.invalidateQueries({ queryKey: ['clients'] });
    },
  });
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
