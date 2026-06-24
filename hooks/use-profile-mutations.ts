import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

/** Update the signed-in coach's display name + initials (RLS: own row only). */
export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { name: string; initials: string }) => {
      const { data, error: userErr } = await supabase.auth.getUser();
      if (userErr || !data.user) throw userErr ?? new Error('Not signed in');

      const { error } = await supabase
        .from('profiles')
        .update({ name: vars.name.trim(), initials: vars.initials.trim().toUpperCase() })
        .eq('id', data.user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile'] }),
  });
}
