import { useCallback } from 'react';
import { useLoadingState } from './useLoadingState';
import { useErrorState } from './useErrorState';

export function useAsyncOperation() {
  const { loading, startLoading, stopLoading } = useLoadingState();
  const { error, setError, clearError } = useErrorState();
  
  const executeAsync = useCallback(async <T>(operation: () => Promise<T>): Promise<T | null> => {
    startLoading();
    clearError();
    try {
      const result = await operation();
      stopLoading();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      stopLoading();
      return null;
    }
  }, [startLoading, clearError, stopLoading, setError]);
  
  return { 
    loading, 
    error, 
    executeAsync, 
    clearError 
  };
}