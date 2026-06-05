import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ClientStatus } from '@/constants/status';
import { supabase } from '@/lib/supabase';

async function coachId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw error ?? new Error('Not signed in');
  return data.user.id;
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // strip accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  // Short random suffix keeps slugs unique per coach.
  return `${base || 'client'}-${Math.random().toString(36).slice(2, 6)}`;
}

function initialsFrom(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export type NewClient = { name: string; programLabel: string; status: ClientStatus };

/** Create a client for the signed-in coach, then refresh the roster. */
export function useCreateClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: NewClient) => {
      const { data, error } = await supabase
        .from('clients')
        .insert({
          coach_id: await coachId(),
          slug: slugify(vars.name),
          name: vars.name.trim(),
          initials: initialsFrom(vars.name),
          program_label: vars.programLabel.trim() || null,
          status: vars.status,
          adherence: 0,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['clients'] }),
  });
}
