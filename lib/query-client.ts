import { QueryClient } from '@tanstack/react-query';

// Single shared QueryClient for the app. Tuned for mobile:
// - data stays "fresh" for a minute so tab switches don't refetch constantly
// - no refetch-on-focus (that's a web-window concept)
// - one retry to ride out a flaky connection
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 24 * 60 * 60 * 1000, // keep cache a day (groundwork for offline persistence)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
