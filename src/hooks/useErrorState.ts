import { useState, useCallback } from 'react';

export function useErrorState(initialError: string | null = null) {
  const [error, setError] = useState<string | null>(initialError);
  
  const clearError = useCallback(() => setError(null), []);
  
  return { 
    error, 
    setError, 
    clearError, 
    hasError: !!error 
  };
}