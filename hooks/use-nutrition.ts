import { useQuery } from '@tanstack/react-query';

import { addDays, startOfWeek, toDateStr, weekdayIndexOfDate } from '@/lib/datetime';
import { supabase } from '@/lib/supabase';

export type Macro = { key: string; val: number; target: number; unit: string };
export type MealItem = { id: string; f: string; m: string };
export type Meal = { id: string; name: string; time: string; kcal: number; items: MealItem[] };
export type NutritionDay = {
  id: string;
  kcal: number;
  kcalTarget: number;
  adherence: number;
  macros: Macro[];
  meals: Meal[];
};

export type NutritionWeek = {
  /** Nutrition day keyed by weekday index (Mon = 0). */
  byDay: Record<number, NutritionDay>;
  /** Adherence per weekday, 0 where there's no logged day. */
  weekAdherence: number[];
};

const num = (n: number | null) => n ?? 0;

/** Current week's nutrition for a client, keyed by weekday. */
export function useNutritionWeek(clientId?: string) {
  return useQuery({
    queryKey: ['nutrition', 'week', clientId],
    enabled: !!clientId,
    queryFn: async (): Promise<NutritionWeek> => {
      const monday = startOfWeek();
      const { data, error } = await supabase
        .from('nutrition_days')
        .select(
          'id, logged_on, kcal, kcal_target, adherence, nutrition_macros(name, value, target, unit, sort), meals(id, name, time_label, kcal, sort, meal_items(id, food, macros, sort))',
        )
        .eq('client_id', clientId!)
        .gte('logged_on', toDateStr(monday))
        .lt('logged_on', toDateStr(addDays(monday, 7)))
        .order('logged_on');
      if (error) throw error;

      const byDay: Record<number, NutritionDay> = {};
      const weekAdherence = [0, 0, 0, 0, 0, 0, 0];

      for (const row of data ?? []) {
        const idx = weekdayIndexOfDate(row.logged_on);
        weekAdherence[idx] = num(row.adherence);
        byDay[idx] = {
          id: row.id,
          kcal: num(row.kcal),
          kcalTarget: row.kcal_target ?? 0,
          adherence: num(row.adherence),
          macros: [...(row.nutrition_macros ?? [])]
            .sort((a, b) => a.sort - b.sort)
            .map((m) => ({ key: m.name, val: m.value, target: m.target, unit: m.unit })),
          meals: [...(row.meals ?? [])]
            .sort((a, b) => a.sort - b.sort)
            .map((meal) => ({
              id: meal.id,
              name: meal.name,
              time: meal.time_label ?? '',
              kcal: num(meal.kcal),
              items: [...(meal.meal_items ?? [])]
                .sort((a, b) => a.sort - b.sort)
                .map((it) => ({ id: it.id, f: it.food, m: it.macros ?? '' })),
            })),
        };
      }

      return { byDay, weekAdherence };
    },
  });
}
