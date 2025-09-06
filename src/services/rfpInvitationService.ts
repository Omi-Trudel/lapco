import { SupabaseService } from './supabaseService';
import { ErrorHandler } from '@/utils/errorHandler';

export interface RFPInvitation {
  id: string;
  rfp_id: string;
  access_token: string;
  invitation_title?: string;
  status: string;
  created_at: string;
  rfps?: {
    id: string;
    step_data: any;
  };
  anbieter?: {
    id: string;
    name: string;
  };
}

export interface InvitationProvider {
  id: string;
  name: string;
}

/**
 * Service for handling RFP invitations and external access
 */
export class RFPInvitationService {
  /**
   * Load invitation details by access token
   */
  static async getInvitationByToken(token: string): Promise<RFPInvitation | null> {
    try {
      const { data, error } = await SupabaseService.query<RFPInvitation>('rfp_invitations', {
        select: `
          *,
          rfps(id, step_data),
          anbieter(id, name)
        `,
        filters: { access_token: token }
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }

      return data?.[0] || null;
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Laden der Einladung',
        description: 'Die Einladung konnte nicht gefunden werden.'
      });
    }
  }

  /**
   * Get available providers for an RFP invitation
   */
  static async getProvidersForInvitation(invitation: RFPInvitation): Promise<InvitationProvider[]> {
    try {
      const rfpData = (invitation.rfps?.step_data as any) || {};
      const selectedProviders = rfpData.selectedProviders || [];

      if (selectedProviders.length === 0) {
        return [];
      }

      const { data, error } = await SupabaseService.query<InvitationProvider>('anbieter', {
        select: 'id, name',
        filters: { id: { in: selectedProviders } }
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }

      return data || [];
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Laden der Anbieter',
        description: 'Die verfügbaren Anbieter konnten nicht geladen werden.'
      });
    }
  }

  /**
   * Update invitation status
   */
  static async updateInvitationStatus(invitationId: string, status: string): Promise<void> {
    try {
      const { error } = await SupabaseService.update('rfp_invitations', invitationId, { status });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Aktualisieren',
        description: 'Der Einladungsstatus konnte nicht aktualisiert werden.'
      });
    }
  }

  /**
   * Validate access token format and existence
   */
  static validateToken(token: string | null): boolean {
    return token !== null && token.length > 0;
  }
}