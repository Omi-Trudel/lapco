import { useMandatesQuery } from './queries/useMandatesQuery';
import { type Mandate, type CreateMandateData } from '@/services/mandateService';

/**
 * @deprecated Use useMandatesQuery instead for better performance and caching
 * This hook is kept for backward compatibility
 */
export interface UseMandatesReturn {
  mandates: Mandate[];
  activeMandates: Mandate[];
  archivedMandates: Mandate[];
  loading: boolean;
  error: Error | null;
  createMandate: (data: any) => void;
  updateMandate: (args: { id: string; data: Partial<Mandate> }) => Promise<Mandate>;
  deleteMandate: (id: string) => void;
  archiveMandate: (id: string) => void;
  unarchiveMandate: (id: string) => void;
  refetch: () => void;
}

/**
 * @deprecated Use useMandatesQuery instead for better performance and caching
 */
export function useMandates(): UseMandatesReturn {
  const queryResult = useMandatesQuery();

  return {
    mandates: queryResult.mandates,
    activeMandates: queryResult.activeMandates,
    archivedMandates: queryResult.archivedMandates,
    loading: queryResult.isLoading,
    error: queryResult.error,
    createMandate: queryResult.createMandate,
    updateMandate: queryResult.updateMandate,
    deleteMandate: queryResult.deleteMandate,
    archiveMandate: queryResult.archiveMandate,
    unarchiveMandate: queryResult.unarchiveMandate,
    refetch: () => { queryResult.refetch(); }
  };
}