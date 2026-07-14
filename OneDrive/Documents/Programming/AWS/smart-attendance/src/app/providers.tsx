/**
 * App Providers — wraps the application with all required context providers.
 *
 * Includes:
 * - React Query for server state management
 * - Future: Auth provider (Sprint 2)
 * - Future: Notification provider (Sprint 7)
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time of 5 minutes reduces unnecessary refetches
      staleTime: 5 * 60 * 1000,
      // Cache for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Don't refetch on window focus in development
      refetchOnWindowFocus: false,
      // Retry 2 times on failure
      retry: 2,
      // Retry delay with exponential backoff
      retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 10000),
    },
    mutations: {
      retry: 1,
    },
  },
});

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
