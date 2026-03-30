import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface SendInstructionEmailRequest {
  rfpId: string;
  anbieterId: string;
  mandateTitle: string;
  baseUrl: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { rfpId, anbieterId, mandateTitle, baseUrl }: SendInstructionEmailRequest = await req.json();

    if (!rfpId || !anbieterId || !baseUrl) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required fields: rfpId, anbieterId, baseUrl" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log("Send instruction email:", { rfpId, anbieterId, mandateTitle });

    // Look up anbieter details
    const { data: anbieter, error: anbieterError } = await supabase
      .from("anbieter")
      .select("id, name, ansprechpartner, invitation_emails")
      .eq("id", anbieterId)
      .single();

    if (anbieterError || !anbieter) {
      console.error("Anbieter not found:", anbieterError);
      return new Response(
        JSON.stringify({ success: false, error: "Anbieter not found" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Look up invitation to get access_token
    const { data: invitation, error: invError } = await supabase
      .from("rfp_invitations")
      .select("id, access_token")
      .eq("rfp_id", rfpId)
      .eq("anbieter_id", anbieterId)
      .maybeSingle();

    if (invError) {
      console.error("Error fetching invitation:", invError);
    }

    if (!invitation?.access_token) {
      console.error("No invitation/access_token found for", anbieterId);
      return new Response(
        JSON.stringify({ success: false, error: "No invitation found for this provider" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Build the board link
    const boardLink = `${baseUrl.replace(/\/$/, "")}/external/anbieter-board/${rfpId}/${anbieterId}?token=${invitation.access_token}`;

    // Determine recipient emails
    let recipientEmails: string[] = [];
    let contactName: string | null = null;

    const invEmails = anbieter.invitation_emails as string[] | null;
    if (invEmails && invEmails.length > 0) {
      recipientEmails = [...invEmails];
    }

    if (anbieter.ansprechpartner) {
      try {
        const contactData = JSON.parse(anbieter.ansprechpartner);
        contactName = contactData.name;
        if (recipientEmails.length === 0 && contactData.email) {
          recipientEmails = [contactData.email];
        }
      } catch (_e) {
        console.warn("Failed to parse ansprechpartner for", anbieter.name);
      }
    }

    if (recipientEmails.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: "No email address found for this provider" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Build email
    const greeting = contactName || "Sehr geehrte Damen und Herren";
    const title = mandateTitle || "Mandat";

    const rawFrom = (Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev").trim();
    const emailMatch = rawFrom.match(/<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/);
    const fromEmailOnly = emailMatch ? emailMatch[1] : "onboarding@resend.dev";
    const fromAddress = `eRfP System <${fromEmailOnly}>`;

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; color: #333;">
        <h2 style="color: #1a1a2e;">Mandatsinstruktion: ${title}</h2>
        <p>Guten Tag ${greeting},</p>
        <p>wir freuen uns, Ihnen mitteilen zu können, dass <strong>${anbieter.name}</strong> für das Mandat <strong>"${title}"</strong> ausgewählt wurde.</p>
        <p>Bitte nutzen Sie den folgenden Link, um direkt zu Ihrem Mandats-Board zu gelangen:</p>
        <p style="margin: 24px 0;">
          <a href="${boardLink}" style="background-color: #1a1a2e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
            Zum Mandats-Board
          </a>
        </p>
        <p style="font-size: 13px; color: #666;">
          Oder kopieren Sie diesen Link in Ihren Browser:<br/>
          <a href="${boardLink}" style="color: #1a1a2e; word-break: break-all;">${boardLink}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="font-size: 12px; color: #999;">Diese E-Mail wurde automatisch vom eRfP-System versendet.</p>
      </div>
    `;

    const emailsSent = [];
    const emailsFailed = [];

    for (const toEmail of recipientEmails) {
      const emailResponse = await resend.emails.send({
        from: fromAddress,
        to: [toEmail],
        subject: `Mandatsinstruktion: ${title}`,
        html: emailHtml,
      });

      if (emailResponse.error) {
        console.error("Resend error for", toEmail, emailResponse.error);
        emailsFailed.push({ email: toEmail, reason: emailResponse.error.message });
      } else {
        console.log("Instruction email sent to:", toEmail);
        emailsSent.push({ email: toEmail, messageId: emailResponse.data?.id });
      }
    }

    return new Response(
      JSON.stringify({
        success: emailsFailed.length === 0,
        emailsSent: emailsSent.length,
        emailsFailed: emailsFailed.length,
        details: { sent: emailsSent, failed: emailsFailed },
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-instruction-email:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
