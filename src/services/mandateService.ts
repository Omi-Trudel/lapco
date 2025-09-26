import { SupabaseService } from './supabaseService';
import { supabase } from '@/integrations/supabase/client';
import type { User } from "@supabase/supabase-js";
import type { Mandate, CreateMandateData } from '@/types';
import { isValidUUID } from '@/utils/uuidValidation';

// Re-export types for backward compatibility
export type { Mandate, CreateMandateData };

export class MandateService {
  /**
   * Load mandates for a specific user with enhanced data
   */
  static async getMandatesForUser(userId: string, organizationId?: string): Promise<Mandate[]> {
    // Load mandates for user in organization
    
    // Filter by organization only - user will see all mandates in their org
    const filters: any = {};
    if (organizationId) {
      filters.organization_id = organizationId;
    } else {
      // Fallback: if no org specified, filter by user
      filters.owner_id = userId;
    }

    const { data: mandatesData, error } = await SupabaseService.query<Mandate>(
      'mandates',
      {
        filters,
        orderBy: { column: 'created_at', ascending: false }
      }
    );

    if (error || !mandatesData) {
      throw error || new Error('Failed to load mandates');
    }

    // Enhance with owner and RFP status data
    const enhancedMandates = await Promise.all(
      mandatesData.map(async (mandate) => {
        // Load owner profile using user_id filter
        const { data: profileData } = await SupabaseService.query<any>(
          'profiles',
          {
            select: 'display_name',
            filters: { user_id: mandate.owner_id },
            limit: 1
          }
        );
        const profile = profileData?.[0];

        // Load RFP status
        const { data: rfpData } = await SupabaseService.query<any>(
          'rfps',
          {
            select: 'status',
            filters: { mandate_id: mandate.id },
            limit: 1
          }
        );

        return {
          ...mandate,
          owner: { display_name: (profile as any)?.display_name || "Unknown" },
          rfp_status: (rfpData as any)?.[0]?.status || null
        };
      })
    );

    return enhancedMandates;
  }

  /**
   * Create a new mandate
   */
  static async createMandate(
    mandateData: CreateMandateData,
    user: User
  ): Promise<Mandate> {
    // Create mandate with validated service data
    
    // Validate required fields
    if (!mandateData.title?.trim()) {
      throw new Error('Titel ist erforderlich');
    }
    
    if (!mandateData.organization_id) {
      throw new Error('Organisation ist erforderlich');
    }

    // Validate UUIDs
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(mandateData.organization_id)) {
      throw new Error('Ungültige Organisations-ID');
    }

    if (mandateData.owner_id && !uuidRegex.test(mandateData.owner_id)) {
      throw new Error('Ungültige Benutzer-ID');
    }

    const createData = {
      ...mandateData,
      owner_id: mandateData.owner_id || user.id,
      title: mandateData.title.trim(),
      description: mandateData.description?.trim() || null,
      confidential: mandateData.confidential || false,
      status: 'active' as const
    };

    // Prepare final data for database insertion

    const { data, error } = await SupabaseService.insert<Mandate>(
      'mandates',
      createData
    );

    if (error) {
      console.error('Database error creating mandate:', error);
      throw new Error(`Datenbankfehler: ${error.message}`);
    }

    if (!data?.[0]) {
      throw new Error('Mandat wurde nicht erstellt - keine Daten zurückgegeben');
    }

    // Mandate created successfully
    return data[0];
  }

  /**
   * Update an existing mandate
   */
  static async updateMandate(
    mandateId: string,
    updateData: Partial<Mandate>
  ): Promise<Mandate> {
    const { data, error } = await SupabaseService.update<Mandate>(
      'mandates',
      mandateId,
      updateData
    );

    if (error || !data?.[0]) {
      throw error || new Error('Failed to update mandate');
    }

    return data[0];
  }

  /**
   * Delete a mandate and all related data (cascading deletion)
   */
  static async deleteMandate(mandateId: string): Promise<void> {
    // Validate UUID format before calling RPC
    if (!isValidUUID(mandateId)) {
      throw new Error('Ungültige Mandat-ID Format');
    }

    // Use the cascading deletion function to remove all related data
    const { data, error } = await supabase.rpc('delete_mandate_cascade', {
      _mandate_id: mandateId as any // Explicit cast to handle UUID type
    });
    
    if (error) {
      console.error('Database error during cascade deletion:', error);
      throw new Error(`Fehler beim Löschen des Mandats: ${error.message}`);
    }

    // Parse the returned JSON data
    const result = data as any;
    if (!result?.success) {
      const errorMsg = result?.error || 'Unbekannter Fehler beim Löschen';
      console.error('Cascade deletion failed:', errorMsg);
      throw new Error(`Mandat konnte nicht vollständig gelöscht werden: ${errorMsg}`);
    }

    // Log successful deletion statistics
    console.log('Mandate cascade deletion completed:', data);
  }

  /**
   * Archive/Unarchive a mandate
   */
  static async toggleMandateStatus(
    mandateId: string,
    status: 'open' | 'active' | 'rfpd' | 'archived'
  ): Promise<Mandate> {
    return this.updateMandate(mandateId, { status });
  }

  /**
   * Determine matter type from title
   */
  static getMatterTypeFromTitle(title: string): string {
    const titleLower = title.toLowerCase();
    
    if (titleLower.includes("m&a") || titleLower.includes("merger") || 
        titleLower.includes("acquisition") || titleLower.includes("übernahme")) {
      return "M&A";
    } else if (titleLower.includes("litigation") || titleLower.includes("dispute") || 
               titleLower.includes("streit") || titleLower.includes("prozess")) {
      return "Litigation";
    } else if (titleLower.includes("contract") || titleLower.includes("vertrag")) {
      return "Contract";
    } else if (titleLower.includes("compliance") || titleLower.includes("regulatory")) {
      return "Compliance";
    } else if (titleLower.includes("employment") || titleLower.includes("arbeitsrecht")) {
      return "Employment";
    } else if (titleLower.includes("corporate") || titleLower.includes("gesellschaftsrecht")) {
      return "Corporate";
    } else if (titleLower.includes("real estate") || titleLower.includes("immobilien")) {
      return "Real Estate";
    } else if (titleLower.includes("tax") || titleLower.includes("steuer")) {
      return "Tax";
    } else if (titleLower.includes("ip") || titleLower.includes("intellectual property") || 
               titleLower.includes("patent")) {
      return "IP";
    }
    
    return "General";
  }
}