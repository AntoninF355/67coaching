import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type ProgramExercise = {
  id: string;
  name: string;
  group: string;
  sets: number;
  reps: string;
  load: string;
};
export type ProgramDay = {
  id: string;
  weekday: string;
  focus: string;
  rest: boolean;
  exercises: ProgramExercise[];
};
export type Program = {
  name: string;
  phase: string;
  split: string;
  days: ProgramDay[];
};

/** A client's most recent program, with its days and exercises (ordered). */
export function useProgram(clientId?: string) {
  return useQuery({
    queryKey: ['program', clientId],
    enabled: !!clientId,
    queryFn: async (): Promise<Program | null> => {
      const { data: prog, error: progErr } = await supabase
        .from('programs')
        .select('id, name, phase, split')
        .eq('client_id', clientId!)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (progErr) throw progErr;
      if (!prog) return null;

      const { data: days, error: daysErr } = await supabase
        .from('program_days')
        .select('id, weekday, focus, is_rest, sort, exercises(id, name, muscle_group, sets, reps, load, sort)')
        .eq('program_id', prog.id)
        .order('sort');
      if (daysErr) throw daysErr;

      return {
        name: prog.name,
        phase: prog.phase ?? '',
        split: prog.split ?? '',
        days: (days ?? []).map((d) => ({
          id: d.id,
          weekday: d.weekday,
          focus: d.focus ?? '',
          rest: d.is_rest,
          exercises: [...(d.exercises ?? [])]
            .sort((a, b) => a.sort - b.sort)
            .map((e) => ({
              id: e.id,
              name: e.name,
              group: e.muscle_group ?? '',
              sets: e.sets ?? 0,
              reps: e.reps ?? '',
              load: e.load ?? '',
            })),
        })),
      };
    },
  });
}

export type LibraryExercise = { name: string; group: string };

/** Global exercise library for the "add exercise" picker. */
export function useExerciseLibrary() {
  return useQuery({
    queryKey: ['exercise-library'],
    queryFn: async (): Promise<LibraryExercise[]> => {
      const { data, error } = await supabase
        .from('exercise_library')
        .select('name, muscle_group')
        .order('name');
      if (error) throw error;
      return (data ?? []).map((e) => ({ name: e.name, group: e.muscle_group }));
    },
  });
}
