import { useQuery } from '@tanstack/react-query';

import type { Database } from '@/constants/database.types';
import { supabase } from '@/lib/supabase';

export type Client = Database['public']['Tables']['clients']['Row'];

/** Full roster for the signed-in coach, ordered by name. */
export function useClients() {
  return useQuery({
    queryKey: ['clients'],
    queryFn: async (): Promise<Client[]> => {
      const { data, error } = await supabase.from('clients').select('*').order('name');
      if (error) throw error;
      return data ?? [];
    },
  });
}
