import { SupabaseService } from './supabaseService';
import { supabase } from '@/integrations/supabase/client';
import type { User } from "@supabase/supabase-js";
import type { Mandate, CreateMandateData } from '@/types';
import { isValidUUID } from '@/utils/uuidValidation';
import { Result, success, failure, ErrorCode } from '@/types/result';
import { mapSupabaseError } from '@/utils/errorMapper';

// Re-export types for backward compatibility
export type { Mandate, CreateMandateData };

export class MandateService {
  /**
   * Load mandates for a specific user with enhanced data
   */
  static async getMandatesForUser(userId: string, organizationId?: string): Promise<Result<Mandate[]>> {
    // OPTIMIZED: Single query with nested selects instead of N+1 pattern
    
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
      return failure(
        mapSupabaseError(error).code,
        mapSupabaseError(error).message
      );
    }

    if (!mandatesData) {
      return success([]);
    }

    // Transform nested response to flat Mandate format
    const enhancedMandates: Mandate[] = mandatesData.map((mandate: any) => {
      const displayName = mandate.profiles?.display_name || 'Unknown';
      
      const rfps = mandate.rfps || [];
      const firstRfp = rfps[0];
      const rfpStatus = firstRfp?.status || null;
      
      let awardedLawFirm: string | null = null;
      if (firstRfp?.rfp_invitations) {
        const acceptedInvitation = firstRfp.rfp_invitations.find(
          (inv: any) => inv.status === 'accepted'
        );
        awardedLawFirm = acceptedInvitation?.anbieter?.name || null;
      }

      const { profiles, rfps: _rfps, ...mandateFields } = mandate;
      
      return {
        ...mandateFields,
        owner: { display_name: displayName },
        rfp_status: rfpStatus,
        awarded_law_firm: awardedLawFirm
      } as Mandate;
    });

    return success(enhancedMandates);
  }

  /**
   * Create a new mandate
   */
  static async createMandate(
    mandateData: CreateMandateData,
    user: User
  ): Promise<Result<Mandate>> {
    // Validate required fields
    if (!mandateData.title?.trim()) {
      return failure(ErrorCode.REQUIRED_FIELD_MISSING, 'Titel ist erforderlich');
    }
    
    if (!mandateData.organization_id) {
      return failure(ErrorCode.REQUIRED_FIELD_MISSING, 'Organisation ist erforderlich');
    }

    // Validate UUIDs
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(mandateData.organization_id)) {
      return failure(ErrorCode.INVALID_UUID, 'Ungültige Organisations-ID');
    }

    if (mandateData.owner_id && !uuidRegex.test(mandateData.owner_id)) {
      return failure(ErrorCode.INVALID_UUID, 'Ungültige Benutzer-ID');
    }

    const createData = {
      ...mandateData,
      owner_id: mandateData.owner_id || user.id,
      title: mandateData.title.trim(),
      description: mandateData.description?.trim() || null,
      confidential: mandateData.confidential || false,
      status: 'active' as const
    };

    const { data, error } = await SupabaseService.insert<Mandate>(
      'mandates',
      createData
    );

    if (error) {
      console.error('Database error creating mandate:', error);
      return failure(ErrorCode.DATABASE_ERROR, `Datenbankfehler: ${error.message}`);
    }

    if (!data?.[0]) {
      return failure(ErrorCode.DATABASE_ERROR, 'Mandat wurde nicht erstellt - keine Daten zurückgegeben');
    }

    return success(data[0]);
  }

  /**
   * Update an existing mandate
   */
  static async updateMandate(
    mandateId: string,
    updateData: Partial<Mandate>
  ): Promise<Result<Mandate>> {
    const { data, error } = await SupabaseService.update<Mandate>(
      'mandates',
      mandateId,
      updateData
    );

    if (error) {
      return failure(
        mapSupabaseError(error).code,
        mapSupabaseError(error).message
      );
    }

    if (!data?.[0]) {
      return failure(ErrorCode.NOT_FOUND, 'Mandat nicht gefunden');
    }

    return success(data[0]);
  }

  /**
   * Delete a mandate and all related data (cascading deletion)
   */
  static async deleteMandate(mandateId: string): Promise<Result<void>> {
    // Validate UUID format
    if (!isValidUUID(mandateId)) {
      return failure(ErrorCode.INVALID_UUID, 'Ungültige Mandat-ID Format');
    }

    try {
      // Check if mandate exists first
      const { data: mandateExists } = await SupabaseService.getSingle<any>('mandates', mandateId);
      if (!mandateExists) {
        return failure(ErrorCode.NOT_FOUND, 'Mandat nicht gefunden');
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
      if (messageIds.length > 0) {
        await supabase.from('message_read_status').delete().in('message_id', messageIds);
      }
      if (messageThreadIds.length > 0) {
        await supabase.from('message_drafts').delete().in('thread_id', messageThreadIds);
        await supabase.from('messages').delete().in('thread_id', messageThreadIds);
      }
      if (rfpIds.length > 0) {
        await supabase.from('message_threads').delete().in('rfp_id', rfpIds);
      }
      if (rfpInvitationIds.length > 0) {
        await supabase.from('external_work_package_submissions').delete().in('rfp_invitation_id', rfpInvitationIds);
      }
      if (workPackageIds.length > 0) {
        await supabase.from('work_package_hourly_rates').delete().in('work_package_id', workPackageIds);
        await supabase.from('activities').delete().in('work_package_id', workPackageIds);
      }
      if (phaseIds.length > 0) {
        await supabase.from('work_packages').delete().in('phase_id', phaseIds);
      }
      if (rfpIds.length > 0) {
        await supabase.from('anbieter_rfp_boards').delete().in('rfp_id', rfpIds);
        await supabase.from('rfp_invitations').delete().in('rfp_id', rfpIds);
      }

      await supabase.from('rfps').delete().eq('mandate_id', mandateId);
      await supabase.from('phases').delete().eq('mandate_id', mandateId);
      await supabase.from('mandate_work_packages').delete().eq('mandate_id', mandateId);
      await supabase.from('mandate_members').delete().eq('mandate_id', mandateId);
      await supabase.from('unified_templates').delete().eq('matter_id', mandateId);
      await supabase.from('mandates').update({ template_id: null }).eq('id', mandateId);
      await supabase.from('matter_templates').delete().eq('mandate_id', mandateId);
      await supabase.from('mandate_templates').delete().eq('mandate_id', mandateId);

      const { error: deleteError } = await supabase
        .from('mandates')
        .delete()
        .eq('id', mandateId);

      if (deleteError) {
        return failure(
          mapSupabaseError(deleteError).code,
          `Fehler beim Löschen des Mandats: ${deleteError.message}`
        );
      }

      console.log('Mandate and all related data successfully deleted:', mandateId);
      return success(undefined);
      
    } catch (error: any) {
      console.error('Error during mandate deletion:', error);
      return failure(
        ErrorCode.DATABASE_ERROR,
        `Fehler beim Löschen des Mandats: ${error.message || 'Unbekannter Fehler'}`
      );
    }
  }

  /**
   * Archive/Unarchive a mandate
   */
  static async toggleMandateStatus(
    mandateId: string,
    status: 'active' | 'rfpd' | 'archived' | 'instructed'
  ): Promise<Result<Mandate>> {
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
    } else if (titleLower.includes("audit") || titleLower.includes("prüfung") || 
               titleLower.includes("revision")) {
      return "Audit";
    } else if (titleLower.includes("antitrust") || titleLower.includes("kartell") || 
               titleLower.includes("wettbewerb") || titleLower.includes("competition")) {
      return "Antitrust";
    }
    
    return "General";
  }
}
