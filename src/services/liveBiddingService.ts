import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface BidSubmissionResult {
  success: boolean;
  bid_id?: string;
  extended?: boolean;
  new_end_time?: string;
  time_remaining?: number;
  message?: string;
}

export interface BidValidationResult {
  valid: boolean;
  message: string;
  current_lowest?: number;
  min_decrement?: number;
  proposed_price?: number;
}

export class LiveBiddingService {
  
  /**
   * Validates a bid before submission
   */
  static async validateBid(
    auctionId: string, 
    bidderId: string, 
    price: number
  ): Promise<BidValidationResult> {
    try {
      const { data, error } = await supabase.rpc('validate_bid_amount', {
        _auction_id: auctionId,
        _bidder_id: bidderId,
        _new_price: price
      });

      if (error) throw error;
      
      return data as unknown as BidValidationResult;
    } catch (error) {
      console.error('Error validating bid:', error);
      return {
        valid: false,
        message: 'Failed to validate bid. Please try again.'
      };
    }
  }

  /**
   * Submits a bid to the auction
   */
  static async submitBid(
    auctionId: string,
    bidderId: string,
    price: number,
    note?: string
  ): Promise<BidSubmissionResult> {
    try {
      const { data, error } = await supabase.rpc('submit_auction_bid', {
        _auction_id: auctionId,
        _bidder_id: bidderId,
        _price_eur: price,
        _note: note
      });

      if (error) throw error;

      const result = data as unknown as BidSubmissionResult;
      
      if (result.success) {
        toast({
          title: "Gebot erfolgreich abgegeben",
          description: `Ihr Gebot über €${price.toLocaleString()} wurde registriert.`,
        });

        if (result.extended) {
          toast({
            title: "Auktion verlängert",
            description: "Die Auktion wurde aufgrund Ihres Last-Minute-Gebots verlängert.",
          });
        }
      } else {
        toast({
          title: "Gebot abgelehnt",
          description: result.message || "Ihr Gebot konnte nicht verarbeitet werden.",
          variant: "destructive",
        });
      }

      return result;
    } catch (error) {
      console.error('Error submitting bid:', error);
      const errorResult: BidSubmissionResult = {
        success: false,
        message: 'Fehler beim Übermitteln des Gebots. Bitte versuchen Sie es erneut.'
      };
      
      toast({
        title: "Fehler",
        description: errorResult.message,
        variant: "destructive",
      });

      return errorResult;
    }
  }

  /**
   * Updates the auction phase
   */
  static async updateAuctionPhase(auctionId: string, phase: 'setup' | 'lobby' | 'active' | 'paused' | 'ended' | 'cancelled'): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('update_auction_phase', {
        _auction_id: auctionId,
        _new_phase: phase
      });

      if (error) throw error;
      
      return data as boolean;
    } catch (error) {
      console.error('Error updating auction phase:', error);
      return false;
    }
  }

  /**
   * Updates bidder connection status
   */
  static async updateBidderConnection(
    bidderId: string, 
    status: string, 
    isConnected: boolean = true
  ): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('update_bidder_connection', {
        _bidder_id: bidderId,
        _status: status,
        _is_connected: isConnected
      });

      if (error) throw error;
      
      return data as boolean;
    } catch (error) {
      console.error('Error updating bidder connection:', error);
      return false;
    }
  }

  /**
   * Gets current auction status and timing
   */
  static async getAuctionStatus(auctionId: string) {
    try {
      const { data, error } = await supabase
        .from('auctions')
        .select(`
          id,
          current_phase,
          current_end_time,
          scheduled_end_time,
          extension_count,
          live_participants_count,
          minimum_bid_decrement,
          anti_sniping_window_min,
          anti_sniping_extension_min,
          max_extensions
        `)
        .eq('id', auctionId)
        .single();

      if (error) throw error;
      
      return data;
    } catch (error) {
      console.error('Error getting auction status:', error);
      return null;
    }
  }

  /**
   * Gets the current leading bid information
   */
  static async getCurrentLeader(auctionId: string) {
    try {
      const { data, error } = await supabase
        .from('bids')
        .select(`
          id,
          price_eur,
          created_at,
          bidder_id,
          bidders (
            id,
            name,
            logo_url,
            color
          )
        `)
        .eq('auction_id', auctionId)
        .eq('is_valid', true)
        .order('price_eur', { ascending: true })
        .order('created_at', { ascending: true })
        .limit(1);

      if (error) throw error;
      
      return data[0] || null;
    } catch (error) {
      console.error('Error getting current leader:', error);
      return null;
    }
  }

  /**
   * Sets up real-time subscription for auction updates
   */
  static subscribeToAuctionUpdates(
    auctionId: string, 
    onBidUpdate: (bid: any) => void,
    onAuctionUpdate: (auction: any) => void,
    onBidderUpdate: (bidder: any) => void
  ) {
    const channel = supabase
      .channel(`auction-${auctionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bids',
          filter: `auction_id=eq.${auctionId}`
        },
        (payload) => {
          console.log('New bid received:', payload.new);
          onBidUpdate(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'auctions',
          filter: `id=eq.${auctionId}`
        },
        (payload) => {
          console.log('Auction updated:', payload.new);
          onAuctionUpdate(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bidders',
          filter: `auction_id=eq.${auctionId}`
        },
        (payload) => {
          console.log('Bidder updated:', payload.new);
          onBidderUpdate(payload.new);
        }
      )
      .subscribe();

    return channel;
  }
}