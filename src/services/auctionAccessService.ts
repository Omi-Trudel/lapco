import { supabase } from '@/integrations/supabase/client';
import { SupabaseService } from '@/services/supabaseService';
import { ErrorHandler } from '@/utils/errorHandler';

interface AuctionAccessInfo {
  id: string;
  project_name: string;
  start_time: string;
  current_end_time: string;
  status: string;
  currency: string;
  anbieter: {
    id: string;
    name: string;
    logo_url?: string;
  };
}

interface AuctionAccessToken {
  id: string;
  auction_id: string;
  anbieter_id: string;
  access_token: string;
  status: string;
  invitation_sent_at?: string;
  first_access_at?: string;
  last_access_at?: string;
  created_at: string;
}

/**
 * Service for managing auction access control and authentication
 */
export class AuctionAccessService {
  /**
   * Get auction information by access token
   */
  static async getAuctionInfoByToken(token: string): Promise<AuctionAccessInfo | null> {
    try {
      const { data, error } = await supabase
        .from('auction_access_tokens')
        .select(`
          auction_id,
          anbieter_id,
          status,
          auctions!inner(
            id,
            project_name,
            start_time,
            current_end_time,
            status,
            currency
          ),
          anbieter!inner(
            id,
            name,
            logo_url
          )
        `)
        .eq('access_token', token)
        .single();

      if (error) {
        console.error('Error fetching auction info:', error);
        return null;
      }

      if (!data) {
        return null;
      }

      return {
        id: (data.auctions as any).id,
        project_name: (data.auctions as any).project_name,
        start_time: (data.auctions as any).start_time,
        current_end_time: (data.auctions as any).current_end_time,
        status: (data.auctions as any).status,
        currency: (data.auctions as any).currency,
        anbieter: {
          id: (data.anbieter as any).id,
          name: (data.anbieter as any).name,
          logo_url: (data.anbieter as any).logo_url
        }
      };
    } catch (error) {
      console.error('Error in getAuctionInfoByToken:', error);
      return null;
    }
  }

  /**
   * Validate auction access token
   */
  static async validateAuctionToken(token: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('auction_access_tokens')
        .select('id, status')
        .eq('access_token', token)
        .single();

      if (error || !data) {
        return false;
      }

      // Check if token is still valid (not expired/revoked)
      return data.status !== 'revoked' && data.status !== 'expired';
    } catch (error) {
      console.error('Error validating auction token:', error);
      return false;
    }
  }

  /**
   * Track auction access (first access, last access, etc.)
   */
  static async trackAuctionAccess(
    token: string, 
    activityType: 'first_access' | 'last_access'
  ): Promise<void> {
    try {
      // First get the token info
      const { data: tokenData, error: tokenError } = await supabase
        .from('auction_access_tokens')
        .select('id, first_access_at')
        .eq('access_token', token)
        .single();

      if (tokenError || !tokenData) {
        throw new Error('Invalid access token');
      }

      // Determine what to update
      const updates: any = {
        last_access_at: new Date().toISOString()
      };

      // Set first access if this is the first time
      if (activityType === 'first_access' && !tokenData.first_access_at) {
        updates.first_access_at = new Date().toISOString();
        updates.status = 'accessed';
      }

      // Update the token
      const { error: updateError } = await supabase
        .from('auction_access_tokens')
        .update(updates)
        .eq('id', tokenData.id);

      if (updateError) {
        throw updateError;
      }
    } catch (error) {
      console.error('Error tracking auction access:', error);
      throw error;
    }
  }

  /**
   * Get external user's auction access permissions
   */
  static async getUserAuctionAccess(userId: string): Promise<AuctionAccessToken[]> {
    try {
      // Get external user info first
      const { data: externalUser, error: userError } = await supabase
        .from('external_users')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (userError || !externalUser) {
        return [];
      }

      // First get the anbieter IDs this external user is associated with
      const { data: anbieterAssociations, error: assocError } = await supabase
        .from('external_user_anbieter')
        .select('anbieter_id')
        .eq('external_user_id', externalUser.id);

      if (assocError) {
        console.error('Error fetching anbieter associations:', assocError);
        return [];
      }

      const anbieterIds = anbieterAssociations?.map(assoc => assoc.anbieter_id) || [];

      if (anbieterIds.length === 0) {
        return [];
      }

      // Get auction access through anbieter associations
      const { data, error } = await supabase
        .from('auction_access_tokens')
        .select(`
          *,
          auctions!inner(project_name, start_time, status),
          anbieter!inner(id, name)
        `)
        .in('anbieter_id', anbieterIds);

      if (error) {
        console.error('Error fetching user auction access:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserAuctionAccess:', error);
      return [];
    }
  }

  /**
   * Check if user can access specific auction
   */
  static async canUserAccessAuction(
    userId: string, 
    auctionId: string, 
    token?: string
  ): Promise<boolean> {
    try {
      // If token is provided, validate it
      if (token) {
        const { data: tokenData, error: tokenError } = await supabase
          .from('auction_access_tokens')
          .select(`
            id,
            anbieter_id,
            status,
            external_user_anbieter!inner(
              external_users!inner(user_id)
            )
          `)
          .eq('access_token', token)
          .eq('auction_id', auctionId)
          .single();

        if (tokenError || !tokenData) {
          return false;
        }

        // Check if the token belongs to this user
        const externalUsers = (tokenData as any).external_user_anbieter;
        return externalUsers?.some((assoc: any) => 
          assoc.external_users?.user_id === userId
        );
      }

      // General check without token
      const { data: externalUser, error: userError } = await supabase
        .from('external_users')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (userError || !externalUser) {
        return false;
      }

      // First get the anbieter IDs this external user is associated with
      const { data: anbieterAssociations, error: assocError } = await supabase
        .from('external_user_anbieter')
        .select('anbieter_id')
        .eq('external_user_id', externalUser.id);

      if (assocError) {
        return false;
      }

      const anbieterIds = anbieterAssociations?.map(assoc => assoc.anbieter_id) || [];

      if (anbieterIds.length === 0) {
        return false;
      }

      // Check if user has any auction access tokens for this auction
      const { data: accessTokens, error: accessError } = await supabase
        .from('auction_access_tokens')
        .select('id')
        .eq('auction_id', auctionId)
        .in('anbieter_id', anbieterIds);

      if (accessError) {
        return false;
      }

      return (accessTokens || []).length > 0;
    } catch (error) {
      console.error('Error checking auction access:', error);
      return false;
    }
  }

  /**
   * Track lobby activity for auction participants
   */
  static async trackLobbyActivity(
    auctionId: string,
    anbieterId: string,
    activityType: 'joined_lobby' | 'connection_test' | 'ready_signal' | 'left_lobby',
    activityData: any = {}
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('auction_lobby_activities')
        .insert({
          auction_id: auctionId,
          anbieter_id: anbieterId,
          activity_type: activityType,
          activity_data: activityData
        });

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error tracking lobby activity:', error);
      throw error;
    }
  }

  /**
   * Get auction lobby status for a user
   */
  static async getAuctionLobbyStatus(auctionId: string, token: string) {
    try {
      // Get auction and anbieter info from token
      const auctionInfo = await this.getAuctionInfoByToken(token);
      if (!auctionInfo) {
        throw new Error('Invalid auction access');
      }

      // Get latest lobby activities
      const { data: activities, error } = await supabase
        .from('auction_lobby_activities')
        .select('*')
        .eq('auction_id', auctionId)
        .eq('anbieter_id', auctionInfo.anbieter.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        throw error;
      }

      // Get auction status
      const { data: auction, error: auctionError } = await supabase
        .from('auctions')
        .select('status, start_time, current_end_time')
        .eq('id', auctionId)
        .single();

      if (auctionError) {
        throw auctionError;
      }

      return {
        auction: auction,
        anbieter: auctionInfo.anbieter,
        activities: activities || [],
        canJoin: auction?.status === 'pending' || auction?.status === 'live'
      };
    } catch (error) {
      console.error('Error getting lobby status:', error);
      throw error;
    }
  }
}