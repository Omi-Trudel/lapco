import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { ErrorHandler } from '@/utils/errorHandler';

interface QueryProviderProps {
  children: ReactNode;
}

// Create QueryClient outside component to avoid re-initialization
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error: any) => {
        // Don't retry on auth errors
        if (error?.message?.includes('JWT') || error?.message?.includes('unauthorized')) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error: any) => {
        ErrorHandler.handle(error, {
          title: 'Aktion fehlgeschlagen',
          logError: true,
        });
      },
    },
  },
});

export function QueryProvider({ children }: QueryProviderProps) {

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}