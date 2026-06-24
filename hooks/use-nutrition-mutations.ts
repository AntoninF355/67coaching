import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

async function coachId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not signed in');
  return data.user.id;
}

const DEFAULT_MACROS = [
  { name: 'Protein', target: 180 },
  { name: 'Carbs', target: 220 },
  { name: 'Fat', target: 60 },
];

/** Start a nutrition day (with default macro targets) for a given date. */
export function useCreateNutritionDay(clientId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (date: string) => {
      const coach = await coachId();
      const { data: day, error } = await supabase
        .from('nutrition_days')
        .insert({ coach_id: coach, client_id: clientId!, logged_on: date, kcal: 0, kcal_target: 2000, adherence: 0 })
        .select('id')
        .single();
      if (error) throw error;

      const { error: macrosErr } = await supabase.from('nutrition_macros').insert(
        DEFAULT_MACROS.map((m, sort) => ({
          coach_id: coach,
          nutrition_day_id: day.id,
          name: m.name,
          value: 0,
          target: m.target,
          unit: 'g',
          sort,
        })),
      );
      if (macrosErr) throw macrosErr;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['nutrition', 'week', clientId] }),
  });
}

/** Add a meal to a nutrition day. */
export function useAddMeal(clientId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { nutritionDayId: string; name: string; time: string; kcal: number; sort: number }) => {
      const { error } = await supabase.from('meals').insert({
        coach_id: await coachId(),
        nutrition_day_id: vars.nutritionDayId,
        name: vars.name.trim(),
        time_label: vars.time.trim() || null,
        kcal: vars.kcal,
        sort: vars.sort,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['nutrition', 'week', clientId] }),
  });
}

/** Add a food item to a meal. */
export function useAddMealItem(clientId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { mealId: string; food: string; macros: string; sort: number }) => {
      const { error } = await supabase.from('meal_items').insert({
        coach_id: await coachId(),
        meal_id: vars.mealId,
        food: vars.food.trim(),
        macros: vars.macros.trim() || null,
        sort: vars.sort,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['nutrition', 'week', clientId] }),
  });
}
