import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

interface BudgetAlert {
  allocation_id: string;
  allocation_key: string;
  utilization_pct: number;
  allocated_amount: number;
  consumed_amount: number;
  reserved_amount: number;
  organization_id: string;
  fiscal_year: number;
}

serve(async (req) => {
  try {
    const { alert }: { alert: BudgetAlert } = await req.json();

    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get organization admins
    const { data: orgUsers, error: usersError } = await supabase
      .from('organization_users')
      .select('user_id, profiles:user_id(email, full_name)')
      .eq('organization_id', alert.organization_id)
      .eq('role', 'admin');

    if (usersError) throw usersError;

    const adminEmails = orgUsers
      .map((ou: any) => ou.profiles?.email)
      .filter(Boolean);

    if (adminEmails.length === 0) {
      return new Response(JSON.stringify({ error: 'No admin emails found' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Determine severity
    const severity = alert.utilization_pct >= 90 ? 'critical' : 'warning';
    const severityLabel = severity === 'critical' ? '🚨 KRITISCH' : '⚠️ WARNUNG';

    // Send email via Resend
    const emailBody = {
      from: 'eRfP Budget Alerts <alerts@erfp.com>',
      to: adminEmails,
      subject: `${severityLabel}: Budget ${alert.allocation_key} bei ${alert.utilization_pct.toFixed(0)}%`,
      html: `
        <h2>${severityLabel}: Budgetwarnung</h2>
        <p>Das Budget <strong>${alert.allocation_key}</strong> hat eine kritische Auslastung erreicht.</p>
        
        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Allokation:</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd;">${alert.allocation_key}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Geschäftsjahr:</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd;">${alert.fiscal_year}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Auslastung:</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd; color: ${severity === 'critical' ? '#dc2626' : '#ea580c'};">
              <strong>${alert.utilization_pct.toFixed(1)}%</strong>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Allokiert:</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd;">€${alert.allocated_amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Verbraucht:</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd;">€${alert.consumed_amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;"><strong>Reserviert:</strong></td>
            <td style="padding: 8px; border: 1px solid #ddd;">€${alert.reserved_amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</td>
          </tr>
        </table>

        <p><strong>Empfohlene Maßnahmen:</strong></p>
        <ul>
          ${severity === 'critical' ? 
            '<li>Sofortige Budgetüberprüfung erforderlich</li><li>Prüfung laufender Mandate</li><li>Budgeterhöhung oder Transfers erwägen</li>' :
            '<li>Monitoring intensivieren</li><li>Neue Commitments prüfen</li><li>Budgetanpassung vorbereiten</li>'
          }
        </ul>

        <p><a href="${SUPABASE_URL.replace('supabase.co', 'lovableproject.com')}/budget" style="display: inline-block; padding: 10px 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px; margin-top: 20px;">Budget Dashboard öffnen</a></p>

        <p style="color: #666; font-size: 12px; margin-top: 30px;">
          Diese E-Mail wurde automatisch vom eRfP Budget Management System generiert.
        </p>
      `
    };

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(emailBody)
    });

    if (!emailResponse.ok) {
      const error = await emailResponse.text();
      throw new Error(`Resend API error: ${error}`);
    }

    const result = await emailResponse.json();

    return new Response(JSON.stringify({ success: true, result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
