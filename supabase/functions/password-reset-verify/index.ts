import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface VerifyResetRequest {
  email: string;
  code: string;
  newPassword: string;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(pw: string): boolean {
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pw);
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, code, newPassword }: VerifyResetRequest = await req.json();

    if (!isValidEmail(email)) {
      return new Response(JSON.stringify({ success: false, error: 'Ungültige E-Mail-Adresse.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (!/^[0-9]{6}$/.test(code || '')) {
      return new Response(JSON.stringify({ success: false, error: 'Ungültiger Code.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (!isStrongPassword(newPassword)) {
      return new Response(JSON.stringify({ success: false, error: 'Passwort: min. 8 Zeichen, mind. 1 Buchstabe und 1 Zahl.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Lookup latest valid token by code
    const { data: tokenRow, error: tokenErr } = await supabase
      .from('password_reset_tokens')
      .select('id, user_id, expires_at, used_at, created_at')
      .eq('reset_code', code)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (tokenErr || !tokenRow) {
      console.warn('Token lookup failed or not found', tokenErr);
      return new Response(JSON.stringify({ success: false, error: 'Ungültiger oder abgelaufener Code.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    if (tokenRow.used_at) {
      return new Response(JSON.stringify({ success: false, error: 'Code wurde bereits verwendet.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (new Date(tokenRow.expires_at) < new Date()) {
      return new Response(JSON.stringify({ success: false, error: 'Code abgelaufen.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Verify email matches user
    const { data: userAdmin, error: adminErr } = await supabase.auth.admin.getUserById(tokenRow.user_id);
    if (adminErr || !userAdmin?.user) {
      console.error('Admin getUserById error', adminErr);
      return new Response(JSON.stringify({ success: false, error: 'Fehler beim Zurücksetzen.' }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if ((userAdmin.user.email || '').toLowerCase() !== email.toLowerCase()) {
      // Generic failure for security
      return new Response(JSON.stringify({ success: false, error: 'Ungültiger oder abgelaufener Code.' }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Update password
    const { error: updErr } = await supabase.auth.admin.updateUserById(tokenRow.user_id, {
      password: newPassword,
    });
    if (updErr) {
      console.error('Password update error', updErr);
      return new Response(JSON.stringify({ success: false, error: 'Passwort konnte nicht aktualisiert werden.' }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Mark token used and reset lock counters (best effort)
    await supabase.from('password_reset_tokens').update({ used_at: new Date().toISOString() }).eq('id', tokenRow.id);
    await supabase.from('profiles').update({ failed_login_attempts: 0, account_locked_until: null }).eq('user_id', tokenRow.user_id);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error('password-reset-verify error:', error);
    return new Response(JSON.stringify({ success: false, error: error.message || 'Interner Fehler' }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});