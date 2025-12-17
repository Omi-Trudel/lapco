import { supabase } from '@/integrations/supabase/client';
import type { OrganizationalUnit } from '@/types/budget';
import { Result, success, failure, ErrorCode } from '@/types/result';
import { mapSupabaseError } from '@/utils/errorMapper';

export class OrganizationalUnitsService {
  static async getUnits(organizationId: string): Promise<Result<OrganizationalUnit[]>> {
    const { data, error } = await supabase
      .from('organizational_units')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('is_active', true)
      .order('unit_name');

    if (error) {
      return failure(
        mapSupabaseError(error).code,
        `Failed to fetch organizational units: ${error.message}`
      );
    }
    
    return success((data || []) as OrganizationalUnit[]);
  }

  static async createUnit(unit: Omit<OrganizationalUnit, 'id' | 'created_at' | 'updated_at'>): Promise<Result<OrganizationalUnit>> {
    const { data, error } = await supabase
      .from('organizational_units')
      .insert(unit)
      .select()
      .single();

    if (error) {
      return failure(
        mapSupabaseError(error).code,
        `Failed to create organizational unit: ${error.message}`
      );
    }
    
    return success(data as OrganizationalUnit);
  }

  static async updateUnit(id: string, updates: Partial<OrganizationalUnit>): Promise<Result<OrganizationalUnit>> {
    const { data, error } = await supabase
      .from('organizational_units')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return failure(
        mapSupabaseError(error).code,
        `Failed to update organizational unit: ${error.message}`
      );
    }
    
    return success(data as OrganizationalUnit);
  }

  static async deleteUnit(id: string): Promise<Result<void>> {
    const { error } = await supabase
      .from('organizational_units')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return failure(
        mapSupabaseError(error).code,
        `Failed to delete organizational unit: ${error.message}`
      );
    }
    
    return success(undefined);
  }
}
