import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AuctionInvitationRequest {
  auctionId: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { auctionId }: AuctionInvitationRequest = await req.json();

    if (!auctionId) {
      return new Response(
        JSON.stringify({ error: 'Auction ID is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Sending auction invitations for auction:', auctionId);

    // Get auction details with access tokens
    const { data: auctionData, error: auctionError } = await supabase
      .from('auctions')
      .select(`
        *,
        access_tokens:auction_access_tokens(
          *,
          anbieter:anbieter_id(
            id,
            name,
            ansprechpartner
          )
        )
      `)
      .eq('id', auctionId)
      .single();

    if (auctionError || !auctionData) {
      console.error('Failed to fetch auction:', auctionError);
      return new Response(
        JSON.stringify({ error: 'Auction not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get email template for auction invitations
    const { data: emailTemplate, error: templateError } = await supabase
      .from('rfp_email_templates')
      .select('*')
      .eq('name', 'Auction Invitation')
      .single();

    if (templateError || !emailTemplate) {
      console.error('Failed to fetch email template:', templateError);
      return new Response(
        JSON.stringify({ error: 'Email template not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const sentInvitations = [];
    const errors = [];

    // Send invitation emails to each anbieter
    for (const token of auctionData.access_tokens) {
      try {
        const anbieter = token.anbieter;
        if (!anbieter?.ansprechpartner) {
          console.warn(`No contact person for anbieter ${anbieter?.name}`);
          continue;
        }

        // Parse email from contact person field (assuming format: "Name <email@domain.com>")
        const emailMatch = anbieter.ansprechpartner.match(/<([^>]+)>/);
        const email = emailMatch ? emailMatch[1] : anbieter.ansprechpartner;

        // Generate auction access URL
        const auctionUrl = `${Deno.env.get('SUPABASE_URL')?.replace('supabase.co', 'lovable.app')}/auction/${auctionId}/lobby?token=${token.access_token}`;

        // Replace placeholders in email template
        const personalizedSubject = emailTemplate.subject
          .replace('{auction_title}', auctionData.project_name)
          .replace('{anbieter_name}', anbieter.name);

        const personalizedBody = emailTemplate.body
          .replace('{anbieter_name}', anbieter.name)
          .replace('{auction_title}', auctionData.project_name)
          .replace('{auction_start_time}', new Date(auctionData.start_time).toLocaleString('de-DE'))
          .replace('{auction_end_time}', new Date(auctionData.scheduled_end_time).toLocaleString('de-DE'))
          .replace('{auction_url}', auctionUrl)
          .replace('{currency}', auctionData.currency || 'EUR');

        // Send email via Resend
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'eRfP Auktionen <auktionen@erfp.de>',
            to: [email],
            subject: personalizedSubject,
            html: personalizedBody,
          }),
        });

        if (!emailResponse.ok) {
          const errorText = await emailResponse.text();
          throw new Error(`Email sending failed: ${errorText}`);
        }

        // Update access token status to indicate invitation was sent
        await supabase
          .from('auction_access_tokens')
          .update({
            status: 'pending',
            invitation_sent_at: new Date().toISOString()
          })
          .eq('id', token.id);

        sentInvitations.push({
          anbieter_id: anbieter.id,
          anbieter_name: anbieter.name,
          email: email,
          sent_at: new Date().toISOString()
        });

        console.log(`Invitation sent to ${anbieter.name} at ${email}`);

      } catch (error) {
        console.error(`Failed to send invitation to ${token.anbieter?.name}:`, error);
        errors.push({
          anbieter_id: token.anbieter?.id,
          anbieter_name: token.anbieter?.name,
          error: error.message
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        sent_count: sentInvitations.length,
        error_count: errors.length,
        sent_invitations: sentInvitations,
        errors: errors
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in send-auction-invitations function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});