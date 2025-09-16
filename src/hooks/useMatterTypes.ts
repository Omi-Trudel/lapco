import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface MatterType {
  id: string;
  matter_type: string;
  matter_name: string;
  matter_description?: string;
}

export const useMatterTypes = () => {
  return useQuery({
    queryKey: ['matter-types'],
    queryFn: async (): Promise<MatterType[]> => {
      const { data, error } = await supabase
        .from('matter_types')
        .select('id, matter_type, matter_name, matter_description')
        .order('matter_name');

      if (error) {
        throw new Error(`Failed to fetch matter types: ${error.message}`);
      }

      return data || [];
    },
  });
};