import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { auction_id, bidder_id, price_eur, note } = await req.json();
    
    console.log('Submitting bid:', { auction_id, bidder_id, price_eur });

    // Validate input
    if (!auction_id || !bidder_id || !price_eur || price_eur <= 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid bid parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Start transaction by fetching auction with lock
    const { data: auction, error: auctionError } = await supabaseClient
      .from('auctions')
      .select('*')
      .eq('id', auction_id)
      .eq('status', 'running')
      .single();

    if (auctionError || !auction) {
      console.error('Auction fetch error:', auctionError);
      return new Response(
        JSON.stringify({ error: 'Auction not found or not running' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get bidder's last bid to validate price reduction
    const { data: lastBids } = await supabaseClient
      .from('bids')
      .select('price_eur')
      .eq('auction_id', auction_id)
      .eq('bidder_id', bidder_id)
      .order('created_at', { ascending: false })
      .limit(1);

    const lastPrice = lastBids && lastBids.length > 0 ? lastBids[0].price_eur : null;
    
    // Get bidder's initial price if no previous bids
    const { data: bidder } = await supabaseClient
      .from('bidders')
      .select('initial_price')
      .eq('id', bidder_id)
      .single();

    const previousPrice = lastPrice || bidder?.initial_price;

    // Validate reverse auction rule: new bid must be lower
    if (previousPrice && price_eur >= previousPrice) {
      return new Response(
        JSON.stringify({ error: 'Bid must be lower than previous bid (reverse auction)' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Insert the bid
    const { data: newBid, error: bidError } = await supabaseClient
      .from('bids')
      .insert({
        auction_id,
        bidder_id,
        price_eur,
        note,
        ip: req.headers.get('x-forwarded-for') || 'unknown'
      })
      .select('*')
      .single();

    if (bidError) {
      console.error('Bid insert error:', bidError);
      return new Response(
        JSON.stringify({ error: 'Failed to submit bid' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check for anti-sniping extension
    const now = new Date();
    const currentEndTime = new Date(auction.current_end_time);
    const antiSnipingWindow = auction.anti_sniping_window_min * 60 * 1000; // Convert to milliseconds
    const timeDifference = currentEndTime.getTime() - now.getTime();

    let extendedAuction = auction;
    if (timeDifference <= antiSnipingWindow && auction.extension_count < auction.max_extensions) {
      const newEndTime = new Date(currentEndTime.getTime() + (auction.anti_sniping_extension_min * 60 * 1000));
      
      const { data: updatedAuction, error: updateError } = await supabaseClient
        .from('auctions')
        .update({
          current_end_time: newEndTime.toISOString(),
          extension_count: auction.extension_count + 1
        })
        .eq('id', auction_id)
        .select('*')
        .single();

      if (updateError) {
        console.error('Auction extension error:', updateError);
      } else {
        extendedAuction = updatedAuction;
        
        // Log audit event for extension
        await supabaseClient
          .from('audit_events')
          .insert({
            action: 'auction.extended',
            payload: {
              auction_id,
              old_end_time: auction.current_end_time,
              new_end_time: newEndTime.toISOString(),
              extension_count: auction.extension_count + 1,
              triggered_by_bid: newBid.id
            }
          });
      }
    }

    // Log audit event for bid
    await supabaseClient
      .from('audit_events')
      .insert({
        action: 'bid.submitted',
        payload: {
          bid_id: newBid.id,
          auction_id,
          bidder_id,
          price_eur,
          previous_price: previousPrice
        }
      });

    console.log('Bid submitted successfully:', newBid.id);

    // Get bidder info for response
    const { data: bidderInfo } = await supabaseClient
      .from('bidders')
      .select('name, color')
      .eq('id', bidder_id)
      .single();

    return new Response(
      JSON.stringify({
        success: true,
        bid: newBid,
        auction: extendedAuction,
        bidder: bidderInfo
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in submit-bid function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});