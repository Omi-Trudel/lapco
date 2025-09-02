import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SendTestEmailRequest {
  to: string;
  subject?: string;
  html?: string;
  text?: string;
  fromEmail?: string; // optional override
  fromName?: string;  // optional override
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { to, subject, html, text, fromEmail, fromName }: SendTestEmailRequest = await req.json();

    if (!to) {
      return new Response(JSON.stringify({ success: false, error: "Missing 'to'" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const defaultFromEmail = (fromEmail || Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev").trim();
    const defaultFromName = (fromName || "RFP System").trim();

    const emailResponse = await resend.emails.send({
      from: `${defaultFromName} <${defaultFromEmail}>`,
      to: [to],
      subject: subject || "Test E-Mail – RFP System",
      html:
        html ||
        `<div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
          <h2>Resend Test</h2>
          <p>Diese Test-E-Mail bestätigt, dass der E-Mail-Versand erfolgreich eingerichtet wurde.</p>
          <p>Zeitstempel: ${new Date().toISOString()}</p>
        </div>`,
      text: text || `Resend Test erfolgreich. ${new Date().toISOString()}`,
    });

    console.log("send-test-email success:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, id: emailResponse.data?.id || null }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("send-test-email error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error?.message || "Unknown error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});