import { useQuery } from '@tanstack/react-query';

import type { Client } from '@/hooks/use-clients';
import { supabase } from '@/lib/supabase';

/** A single client by its URL slug. */
export function useClient(slug?: string) {
  return useQuery({
    queryKey: ['client', slug],
    enabled: !!slug,
    queryFn: async (): Promise<Client | null> => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('slug', slug!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export type ClientSeries = {
  weight: number[];
  weightStart: string | null;
  weightNow: string | null;
  weightDelta: string | null;
  volume: number[];
  prs: { lift: string; value: string; delta: string | null }[];
};

/** Bodyweight + weekly-volume series and PRs for a client's detail charts. */
export function useClientSeries(clientId?: string) {
  return useQuery({
    queryKey: ['client-series', clientId],
    enabled: !!clientId,
    queryFn: async (): Promise<ClientSeries> => {
      const [bw, vol, prs] = await Promise.all([
        supabase.from('bodyweight_logs').select('kg, logged_on').eq('client_id', clientId!).order('logged_on'),
        supabase.from('volume_logs').select('sets, week_start').eq('client_id', clientId!).order('week_start'),
        supabase.from('prs').select('lift, value, delta').eq('client_id', clientId!).order('created_at'),
      ]);
      if (bw.error) throw bw.error;
      if (vol.error) throw vol.error;
      if (prs.error) throw prs.error;

      const weight = (bw.data ?? []).map((r) => Number(r.kg));
      const start = weight.length ? weight[0] : null;
      const now = weight.length ? weight[weight.length - 1] : null;
      const delta = start != null && now != null ? now - start : null;

      return {
        weight,
        weightStart: start != null ? start.toFixed(1) : null,
        weightNow: now != null ? now.toFixed(1) : null,
        weightDelta:
          delta != null ? `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta).toFixed(1)} kg` : null,
        volume: (vol.data ?? []).map((r) => r.sets),
        prs: (prs.data ?? []).map((p) => ({ lift: p.lift, value: p.value, delta: p.delta })),
      };
    },
  });
}
