import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { OrganizationalUnitsService } from '@/services/organizationalUnitsService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { useToast } from '@/hooks/use-toast';
import { isSuccess } from '@/types/result';
import type { OrganizationalUnit } from '@/types/budget';

export function useOrganizationalUnits() {
  const { activeOrgId } = useOrganization();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['organizational-units', activeOrgId],
    queryFn: async (): Promise<OrganizationalUnit[]> => {
      if (!activeOrgId) return [];
      const result = await OrganizationalUnitsService.getUnits(activeOrgId);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    enabled: !!activeOrgId
  });

  const createMutation = useMutation({
    mutationFn: async (unit: Omit<OrganizationalUnit, 'id' | 'created_at' | 'updated_at'>) => {
      const result = await OrganizationalUnitsService.createUnit(unit);
      if (isSuccess(result)) {
        return result.data;
      }
      throw new Error(result.error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organizational-units'] });
      toast({ title: 'Erfolg', description: 'Organisationseinheit erstellt' });
    },
    onError: (error: Error) => {
      toast({ title: 'Fehler', description: error.message, variant: 'destructive' });
    }
  });

  return {
    units: query.data || [],
    isLoading: query.isLoading,
    createUnit: createMutation.mutate
  };
}
