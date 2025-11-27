import { SupabaseService } from './supabaseService';
import { ErrorHandler } from '@/utils/errorHandler';
import { supabase } from '@/integrations/supabase/client';

export interface RFPAuctionConfig {
  rfpId: string;
  title: string;
  startTime: string;
  endTime: string;
  currency: string;
  visibilityMode: 'rank_only' | 'rank_lowest' | 'rank_all' | 'phase_rank_lowest';
  comparisonValue: 'total_price' | 'comparison_value';
  phases: Array<{
    name: string;
    amount: number;
    comparisonRelevant: boolean;
  }>;
  selectedBidderIds: string[];
  antiSnipingWindow?: number;
  antiSnipingExtension?: number;
  maxExtensions?: number;
}

export interface AuctionAccessToken {
  id: string;
  auction_id: string;
  anbieter_id: string;
  access_token: string;
  status: string;
  invitation_sent_at?: string;
  first_access_at?: string;
  last_access_at?: string;
}

export interface LobbyActivity {
  id: string;
  auction_id: string;
  anbieter_id: string;
  activity_type: 'joined_lobby' | 'connection_test' | 'ready_signal' | 'left_lobby';
  activity_data: any;
  created_at: string;
}

/**
 * Service for integrating RFPs with Auctions and managing auction lifecycle
 */
export class AuctionIntegrationService {
  /**
   * Create an auction from an RFP
   */
  static async createAuctionFromRFP(config: RFPAuctionConfig): Promise<string> {
    try {
      const { data, error } = await supabase.rpc('create_auction_from_rfp', {
        _rfp_id: config.rfpId,
        _auction_config: {
          title: config.title,
          startTime: config.startTime,
          endTime: config.endTime,
          currency: config.currency,
          visibilityMode: config.visibilityMode,
          comparisonValue: config.comparisonValue,
          phases: config.phases,
          minParticipants: config.selectedBidderIds.length,
          antiSnipingWindow: config.antiSnipingWindow || 5,
          antiSnipingExtension: config.antiSnipingExtension || 5,
          maxExtensions: config.maxExtensions || 10
        },
        _selected_bidder_ids: config.selectedBidderIds
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }

      return data;
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Erstellen der Auktion',
        description: 'Die Auktion konnte nicht aus dem RFP erstellt werden.'
      });
    }
  }

  /**
   * Get auction access tokens for an auction
   */
  static async getAuctionAccessTokens(auctionId: string): Promise<AuctionAccessToken[]> {
    try {
      const { data, error } = await SupabaseService.query<AuctionAccessToken>('auction_access_tokens', {
        select: '*',
        filters: { auction_id: auctionId }
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }

      return data || [];
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Laden der Zugangstoken',
        description: 'Die Zugangstoken konnten nicht geladen werden.'
      });
    }
  }

  /**
   * Update access token status (for tracking invitation opens, etc.)
   */
  static async updateAccessTokenStatus(
    tokenId: string, 
    status: string, 
    activityType?: 'invitation_sent' | 'first_access' | 'last_access'
  ): Promise<void> {
    try {
      const updates: any = { status };
      
      if (activityType) {
        const timestampField = `${activityType.replace('_access', '_access_at')}_at`;
        updates[timestampField] = new Date().toISOString();
      }

      const { error } = await SupabaseService.update('auction_access_tokens', tokenId, updates);

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Aktualisieren des Token-Status',
        description: 'Der Token-Status konnte nicht aktualisiert werden.'
      });
    }
  }

  /**
   * Track lobby activity for an anbieter
   */
  static async trackLobbyActivity(
    auctionId: string,
    anbieterId: string,
    activityType: LobbyActivity['activity_type'],
    activityData: any = {}
  ): Promise<void> {
    try {
      const { error } = await SupabaseService.insert('auction_lobby_activities', {
        auction_id: auctionId,
        anbieter_id: anbieterId,
        activity_type: activityType,
        activity_data: activityData
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Tracking der Lobby-Aktivität',
        description: 'Die Lobby-Aktivität konnte nicht gespeichert werden.'
      });
    }
  }

  /**
   * Get lobby activities for an auction
   */
  static async getLobbyActivities(auctionId: string): Promise<LobbyActivity[]> {
    try {
      const { data, error } = await SupabaseService.query<LobbyActivity>('auction_lobby_activities', {
        select: `
          *,
          anbieter:anbieter_id(name, logo_url)
        `,
        filters: { auction_id: auctionId },
        orderBy: { column: 'created_at', ascending: false }
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }

      return data || [];
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Laden der Lobby-Aktivitäten',
        description: 'Die Lobby-Aktivitäten konnten nicht geladen werden.'
      });
    }
  }

  /**
   * Get auction participants status for lobby
   */
  static async getAuctionParticipantsStatus(auctionId: string) {
    try {
      // First, get auction access tokens with anbieter info
      const { data: accessTokens, error: tokensError } = await supabase
        .from('auction_access_tokens')
        .select(`
          *,
          anbieter:anbieter_id(id, name, logo_url)
        `)
        .eq('auction_id', auctionId);

      if (tokensError) {
        throw ErrorHandler.handleSupabaseError(tokensError);
      }

      if (!accessTokens || accessTokens.length === 0) {
        return [];
      }

      // Get anbieter IDs for activity lookup
      const anbieterIds = accessTokens
        .map(token => token.anbieter_id)
        .filter(Boolean);

      // Second, get latest lobby activities for these anbieter
      const { data: activities, error: activitiesError } = await supabase
        .from('auction_lobby_activities')
        .select('*')
        .eq('auction_id', auctionId)
        .in('anbieter_id', anbieterIds)
        .order('created_at', { ascending: false });

      if (activitiesError) {
        throw ErrorHandler.handleSupabaseError(activitiesError);
      }

      // Create a map of latest activity per anbieter
      const latestActivities = new Map();
      if (activities) {
        activities.forEach(activity => {
          if (!latestActivities.has(activity.anbieter_id)) {
            latestActivities.set(activity.anbieter_id, activity);
          }
        });
      }

      // Merge access tokens with their latest activities
      const participantsWithActivities = accessTokens.map(token => ({
        ...token,
        latest_activity: latestActivities.get(token.anbieter_id) || null
      }));

      return participantsWithActivities;
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Laden der Teilnehmer-Status',
        description: 'Der Status der Teilnehmer konnte nicht geladen werden.'
      });
    }
  }

  /**
   * Send auction invitations via email
   */
  static async sendAuctionInvitations(auctionId: string): Promise<void> {
    try {
      // Call edge function to send auction invitation emails
      const { error } = await supabase.functions.invoke('send-auction-invitations', {
        body: { auctionId }
      });

      if (error) {
        throw ErrorHandler.handleSupabaseError(error);
      }
    } catch (error) {
      throw ErrorHandler.handle(error, {
        title: 'Fehler beim Versenden der Einladungen',
        description: 'Die Auktions-Einladungen konnten nicht versendet werden.'
      });
    }
  }
}