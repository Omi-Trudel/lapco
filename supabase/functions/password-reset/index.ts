import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface PasswordResetRequest {
  email: string;
  baseUrl?: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, baseUrl }: PasswordResetRequest = await req.json();

    if (!email || !isValidEmail(email)) {
      return new Response(
        JSON.stringify({ success: false, error: "Ungültige E-Mail-Adresse." }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const userAgent = req.headers.get("user-agent") || undefined;
    const ip = req.headers.get("x-forwarded-for") || undefined;

    // Create or rate-limit a new reset token via RPC
    const { data: resetCode, error: rpcError } = await supabase
      .rpc('create_password_reset_token', { user_email: email, ip_addr: ip, user_agent_str: userAgent });

    // For security, do not reveal whether the user exists
    if (rpcError) {
      // Log but respond with generic success
      console.warn("Password reset RPC error:", rpcError.message);
    }

    const safeBaseUrl = (baseUrl || '').replace(/\/$/, '');
    const loginLink = safeBaseUrl ? `${safeBaseUrl}/auth` : undefined;

    const rawFrom = (Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev").trim();
    const emailMatch = rawFrom.match(/<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/);
    const fromEmailOnly = emailMatch ? emailMatch[1] : "onboarding@resend.dev";
    const fromAddress = `eRfP Passwortdienst <${fromEmailOnly}>`;

    // Build email content. If resetCode is not available (e.g. unknown email), send generic message
    const subject = "Ihr Code zum Zurücksetzen des Passworts";
    const html = resetCode ? `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
        <h2>Passwort zurücksetzen</h2>
        <p>Ihr Bestätigungscode lautet:</p>
        <div style="font-size: 22px; font-weight: bold; letter-spacing: 3px;">${resetCode}</div>
        <p>Der Code ist 15 Minuten gültig.</p>
        ${loginLink ? `<p>Öffnen Sie die Anmeldeseite: <a href="${loginLink}">${loginLink}</a></p>` : ''}
        <p>Wenn Sie diese Anfrage nicht gestellt haben, ignorieren Sie diese E-Mail.</p>
      </div>
    ` : `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
        <h2>Falls ein Konto existiert...</h2>
        <p>Wenn die E-Mail-Adresse existiert, haben wir einen Code gesendet.</p>
        ${loginLink ? `<p>Zur Anmeldung: <a href="${loginLink}">${loginLink}</a></p>` : ''}
      </div>
    `;

    const { error: sendError } = await resend.emails.send({
      from: fromAddress,
      to: [email],
      subject,
      html,
    });

    if (sendError) {
      console.error("Resend send error:", sendError);
      return new Response(
        JSON.stringify({ success: false, error: "E-Mail-Versand fehlgeschlagen." }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("password-reset function error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Interner Fehler' }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});