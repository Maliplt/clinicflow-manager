'use client';

import { useState, useCallback } from 'react';

interface UseLoadingReturn {
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  execute: <T>(fn: () => Promise<T>) => Promise<T | null>;
  clearError: () => void;
}

/**
 * Custom hook for managing loading and error states
 */
export function useLoading(): UseLoadingReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async <T>(fn: () => Promise<T>): Promise<T | null> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await fn();
      return result;
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Bir hata oluştu';
      setError(Array.isArray(message) ? message[0] : message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { isLoading, error, setError, execute, clearError };
}
