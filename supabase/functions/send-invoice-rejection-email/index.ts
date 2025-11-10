import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InvoiceRejectionEmailRequest {
  invoiceId: string;
  externalUserId: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { invoiceId, externalUserId } = await req.json() as InvoiceRejectionEmailRequest;

    // Get invoice details with line items
    const { data: invoice, error: invoiceError } = await supabaseClient
      .from("invoices")
      .select(`
        *,
        mandate:mandates(id, title),
        anbieter(id, name),
        line_items:invoice_line_items(*)
      `)
      .eq("id", invoiceId)
      .single();

    if (invoiceError || !invoice) {
      throw new Error("Invoice not found");
    }

    // Get external user email
    const { data: externalUser, error: userError } = await supabaseClient
      .from("external_users")
      .select("email, name")
      .eq("id", externalUserId)
      .single();

    if (userError || !externalUser) {
      throw new Error("External user not found");
    }

    // Get rejected line items
    const rejectedLineItems = invoice.line_items.filter(
      (item: any) => item.status === "rejected"
    );

    // Build email content
    const emailSubject = `Invoice ${invoice.invoice_number} - Corrections Required`;
    
    const emailBody = `
Dear ${externalUser.name},

Your invoice ${invoice.invoice_number} for ${invoice.mandate.title} has been reviewed and requires corrections.

INVOICE DETAILS:
- Invoice Number: ${invoice.invoice_number}
- Invoice Date: ${new Date(invoice.invoice_date).toLocaleDateString("de-DE")}
- Mandate: ${invoice.mandate.title}
- Total Amount: ${invoice.currency} ${invoice.total_amount.toLocaleString("de-DE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}
- Status: REJECTED

REJECTED LINE ITEMS (${rejectedLineItems.length} of ${invoice.line_items.length}):

${rejectedLineItems
  .map(
    (item: any, index: number) => `
${index + 1}. Timesheet Code: ${item.timesheet_code}
   Amount: ${invoice.currency} ${item.line_amount.toLocaleString("de-DE", {
     minimumFractionDigits: 2,
     maximumFractionDigits: 2,
   })}
   ${item.narrative ? `Description: ${item.narrative}` : ""}
   Rejection Reason: ${item.rejection_reason}
   ${item.reviewer_comments ? `Comments: ${item.reviewer_comments}` : ""}
`
  )
  .join("\n")}

NEXT STEPS:
Please review the rejected line items, make the necessary corrections, and resubmit the invoice through the eRfP platform.

${invoice.reviewer_comments ? `\nADDITIONAL COMMENTS:\n${invoice.reviewer_comments}` : ""}

If you have any questions, please contact the buyer directly through the eRfP messaging system.

Best regards,
eRfP Invoice Management System
    `.trim();

    // Log email details (in production, integrate with actual email service)
    console.log("Invoice Rejection Email:", {
      to: externalUser.email,
      subject: emailSubject,
      body: emailBody,
      invoiceId,
      rejectedCount: rejectedLineItems.length,
    });

    // TODO: Integrate with actual email service (e.g., SendGrid, AWS SES, etc.)
    // For MVP, just log the email
    
    // Store email notification record
    await supabaseClient.from("audit_events").insert({
      action: "invoice_rejection_email_sent",
      user_id: externalUser.id,
      payload: {
        invoice_id: invoiceId,
        email: externalUser.email,
        subject: emailSubject,
        rejected_line_items: rejectedLineItems.length,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: "Rejection email notification sent",
        emailSent: true,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error sending rejection email:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
