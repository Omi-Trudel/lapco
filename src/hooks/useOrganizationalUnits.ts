import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { OrganizationalUnitsService } from '@/services/organizationalUnitsService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { useToast } from '@/hooks/use-toast';

export function useOrganizationalUnits() {
  const { activeOrgId } = useOrganization();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['organizational-units', activeOrgId],
    queryFn: () => OrganizationalUnitsService.getUnits(activeOrgId!),
    enabled: !!activeOrgId
  });

  const createMutation = useMutation({
    mutationFn: OrganizationalUnitsService.createUnit,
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
