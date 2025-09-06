import { SupabaseService } from './supabaseService';
import type { User } from "@supabase/supabase-js";

export interface Mandate {
  id: string;
  title: string;
  description: string | null;
  matter_type?: string | null;
  status: "active" | "archived";
  owner_id: string;
  created_at: string;
  organization_id?: string;
  template_id?: string;
  owner?: {
    display_name: string | null;
  } | null;
  rfp_status?: string | null;
}

export interface CreateMandateData {
  title: string;
  description?: string;
  matter_type?: string;
  owner_id?: string;
  organization_id?: string;
}

export class MandateService {
  /**
   * Load mandates for a specific user with enhanced data
   */
  static async getMandatesForUser(userId: string, organizationId?: string): Promise<Mandate[]> {
    const filters: any = { owner_id: userId };
    if (organizationId) {
      filters.organization_id = organizationId;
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
        // Load owner profile
        const { data: profile } = await SupabaseService.getSingle<any>(
          'profiles',
          mandate.owner_id,
          'display_name'
        );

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
    const createData = {
      ...mandateData,
      owner_id: mandateData.owner_id || user.id
    };

    const { data, error } = await SupabaseService.insert<Mandate>(
      'mandates',
      createData
    );

    if (error || !data?.[0]) {
      throw error || new Error('Failed to create mandate');
    }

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
   * Delete a mandate
   */
  static async deleteMandate(mandateId: string): Promise<void> {
    const { error } = await SupabaseService.delete('mandates', mandateId);
    
    if (error) {
      throw error;
    }
  }

  /**
   * Archive/Unarchive a mandate
   */
  static async toggleMandateStatus(
    mandateId: string,
    status: 'active' | 'archived'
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