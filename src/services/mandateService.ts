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
    // OPTIMIZED: Single query with nested selects instead of N+1 pattern
    // This reduces 72+ queries to 1 query for typical page loads
    
    let query = supabase
      .from('mandates')
      .select(`
        *,
        profiles!mandates_owner_id_profiles_fkey(display_name),
        rfps!rfps_mandate_id_fkey(
          id,
          status,
          rfp_invitations!inner(
            status,
            anbieter:anbieter_id(name)
          )
        )
      `)
      .eq('is_proposal_template', false)
      .order('created_at', { ascending: false });

    // Apply organization or user filter
    if (organizationId) {
      query = query.eq('organization_id', organizationId);
    } else {
      query = query.eq('owner_id', userId);
    }

    const { data: mandatesData, error } = await query;

    if (error) {
      console.error('Error loading mandates:', error);
      throw error;
    }

    if (!mandatesData) {
      return [];
    }

    // Transform nested response to flat Mandate format (maintains identical return structure)
    const enhancedMandates: Mandate[] = mandatesData.map((mandate: any) => {
      // Extract profile display name
      const displayName = mandate.profiles?.display_name || 'Unknown';
      
      // Extract RFP status and awarded law firm from nested data
      const rfps = mandate.rfps || [];
      const firstRfp = rfps[0];
      const rfpStatus = firstRfp?.status || null;
      
      // Find accepted invitation's anbieter name
      let awardedLawFirm: string | null = null;
      if (firstRfp?.rfp_invitations) {
        const acceptedInvitation = firstRfp.rfp_invitations.find(
          (inv: any) => inv.status === 'accepted'
        );
        awardedLawFirm = acceptedInvitation?.anbieter?.name || null;
      }

      // Remove nested objects and return flat structure
      const { profiles, rfps: _rfps, ...mandateFields } = mandate;
      
      return {
        ...mandateFields,
        owner: { display_name: displayName },
        rfp_status: rfpStatus,
        awarded_law_firm: awardedLawFirm
      } as Mandate;
    });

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
    // Validate UUID format
    if (!isValidUUID(mandateId)) {
      throw new Error('Ungültige Mandat-ID Format');
    }

    try {
      // Check if mandate exists first
      const { data: mandateExists } = await SupabaseService.getSingle<any>('mandates', mandateId);
      if (!mandateExists) {
        throw new Error('Mandat nicht gefunden');
      }

      // Get all RFP IDs for this mandate first
      const { data: rfps } = await supabase
        .from('rfps')
        .select('id')
        .eq('mandate_id', mandateId);
      
      const rfpIds = rfps?.map(r => r.id) || [];

      // Get all phase IDs for this mandate
      const { data: phases } = await supabase
        .from('phases')
        .select('id')
        .eq('mandate_id', mandateId);
      
      const phaseIds = phases?.map(p => p.id) || [];

      // Get all work package IDs for these phases
      const { data: workPackages } = await supabase
        .from('work_packages')
        .select('id')
        .in('phase_id', phaseIds);
      
      const workPackageIds = workPackages?.map(wp => wp.id) || [];

      // Get all RFP invitation IDs for these RFPs
      const { data: rfpInvitations } = await supabase
        .from('rfp_invitations')
        .select('id')
        .in('rfp_id', rfpIds);
      
      const rfpInvitationIds = rfpInvitations?.map(ri => ri.id) || [];

      // Get all message thread IDs for these RFPs
      const { data: messageThreads } = await supabase
        .from('message_threads')
        .select('id')
        .in('rfp_id', rfpIds);
      
      const messageThreadIds = messageThreads?.map(mt => mt.id) || [];

      // Get all message IDs for these threads
      const { data: messages } = await supabase
        .from('messages')
        .select('id')
        .in('thread_id', messageThreadIds);
      
      const messageIds = messages?.map(m => m.id) || [];

      // Now delete in correct dependency order
      
      // 1. Delete message-related data (deepest dependencies)
      if (messageIds.length > 0) {
        await supabase
          .from('message_read_status')
          .delete()
          .in('message_id', messageIds);
      }

      if (messageThreadIds.length > 0) {
        await supabase
          .from('message_drafts')
          .delete()
          .in('thread_id', messageThreadIds);
      }

      if (messageThreadIds.length > 0) {
        await supabase
          .from('messages')
          .delete()
          .in('thread_id', messageThreadIds);
      }

      if (rfpIds.length > 0) {
        await supabase
          .from('message_threads')
          .delete()
          .in('rfp_id', rfpIds);
      }

      // 2. Delete external work package submissions
      if (rfpInvitationIds.length > 0) {
        await supabase
          .from('external_work_package_submissions')
          .delete()
          .in('rfp_invitation_id', rfpInvitationIds);
      }

      // 3. Delete work package hourly rates
      if (workPackageIds.length > 0) {
        await supabase
          .from('work_package_hourly_rates')
          .delete()
          .in('work_package_id', workPackageIds);
      }

      // 4. Delete activities
      if (workPackageIds.length > 0) {
        await supabase
          .from('activities')
          .delete()
          .in('work_package_id', workPackageIds);
      }

      // 5. Delete work packages
      if (phaseIds.length > 0) {
        await supabase
          .from('work_packages')
          .delete()
          .in('phase_id', phaseIds);
      }

      // 6. Delete anbieter RFP boards
      if (rfpIds.length > 0) {
        await supabase
          .from('anbieter_rfp_boards')
          .delete()
          .in('rfp_id', rfpIds);
      }

      // 7. Delete RFP invitations
      if (rfpIds.length > 0) {
        await supabase
          .from('rfp_invitations')
          .delete()
          .in('rfp_id', rfpIds);
      }

      // 8. Delete RFPs
      await supabase
        .from('rfps')
        .delete()
        .eq('mandate_id', mandateId);

      // 9. Delete phases
      await supabase
        .from('phases')
        .delete()
        .eq('mandate_id', mandateId);

      // 10. Delete mandate work packages
      await supabase
        .from('mandate_work_packages')
        .delete()
        .eq('mandate_id', mandateId);

      // 11. Delete mandate members
      await supabase
        .from('mandate_members')
        .delete()
        .eq('mandate_id', mandateId);

      // 12. Delete unified templates
      await supabase
        .from('unified_templates')
        .delete()
        .eq('matter_id', mandateId);

      // 13. Clear template_id reference and delete matter templates
      await supabase
        .from('mandates')
        .update({ template_id: null })
        .eq('id', mandateId);

      await supabase
        .from('matter_templates')
        .delete()
        .eq('mandate_id', mandateId);

      await supabase
        .from('mandate_templates')
        .delete()
        .eq('mandate_id', mandateId);

      // 14. Finally delete the mandate itself
      const { error: deleteError } = await supabase
        .from('mandates')
        .delete()
        .eq('id', mandateId);

      if (deleteError) {
        throw deleteError;
      }

      console.log('Mandate and all related data successfully deleted:', mandateId);
      
    } catch (error: any) {
      console.error('Error during mandate deletion:', error);
      throw new Error(`Fehler beim Löschen des Mandats: ${error.message || 'Unbekannter Fehler'}`);
    }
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