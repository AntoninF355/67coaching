import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type AttentionItem = {
  id: string;
  what: string;
  tag: string | null;
  client: { name: string; slug: string } | null;
};

/** "Needs you" flags, newest first, each joined to its client. */
export function useAttention() {
  return useQuery({
    queryKey: ['attention'],
    queryFn: async (): Promise<AttentionItem[]> => {
      const { data, error } = await supabase
        .from('attention')
        .select('id, what, tag, client:clients(name, slug)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data ?? []) as AttentionItem[];
    },
  });
}
