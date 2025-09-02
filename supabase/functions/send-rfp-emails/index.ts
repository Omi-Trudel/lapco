import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SendRFPEmailsRequest {
  rfpData: {
    title: string;
    description: string;
    deadline?: string;
    project_value?: string;
    matter_type?: string;
  };
  selectedProviders: string[]; // Array of provider IDs
  templateId?: string; // Optional template ID, use default if not provided
  senderInfo?: {
    name?: string;
    company?: string;
  };
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { rfpData, selectedProviders, templateId, senderInfo }: SendRFPEmailsRequest = await req.json();

    console.log("Sending RFP emails to providers:", selectedProviders);

    // Get email template
    let template;
    if (templateId) {
      const { data: templateData, error: templateError } = await supabase
        .from('rfp_email_templates')
        .select('*')
        .eq('id', templateId)
        .single();
      
      if (templateError) {
        console.error("Error fetching template:", templateError);
        throw new Error("Template not found");
      }
      template = templateData;
    } else {
      // Get default template, but fall back to built-in template if none found
      const { data: defaultTemplate, error: defaultError } = await supabase
        .from('rfp_email_templates')
        .select('*')
        .eq('is_default', true)
        .maybeSingle();
      
      if (defaultError) {
        console.error("Error fetching default template:", defaultError);
      }
      template = defaultTemplate ?? {
        subject: "Einladung: Angebot für {rfp_title}",
        body:
          "Guten Tag {contact_name},\n\n" +
          "wir laden {company_name} ein, ein Angebot für \"{rfp_title}\" einzureichen.\n\n" +
          "{rfp_description}\n\n" +
          "Frist: {deadline}\n" +
          "Mandatstyp: {matter_type}\n" +
          "Projektwert: {project_value}\n\n" +
          "Bei Fragen wenden Sie sich bitte an {sender_name} ({sender_company}).\n\n" +
          "Freundliche Grüße\n{sender_company}",
      };
    }

    // Get provider details including contact information
    const { data: providers, error: providersError } = await supabase
      .from('anbieter')
      .select('id, name, ansprechpartner')
      .in('id', selectedProviders);

    if (providersError) {
      console.error("Error fetching providers:", providersError);
      throw new Error("Failed to fetch provider details");
    }

    const emailsSent = [];
    const emailsFailed = [];

    // Send emails to each provider
    for (const provider of providers) {
      try {
        let contactEmail = null;
        let contactName = null;

        // Parse contact information from ansprechpartner field
        if (provider.ansprechpartner) {
          try {
            const contactData = JSON.parse(provider.ansprechpartner);
            contactEmail = contactData.email;
            contactName = contactData.name;
          } catch (e) {
            console.warn("Failed to parse contact data for provider:", provider.id);
          }
        }

        if (!contactEmail) {
          console.warn("No email found for provider:", provider.name);
          emailsFailed.push({
            provider: provider.name,
            reason: "Keine E-Mail-Adresse verfügbar"
          });
          continue;
        }

        // Replace placeholders in template
        let emailSubject = template.subject;
        let emailBody = template.body;

        const placeholders = {
          '{company_name}': provider.name,
          '{contact_name}': contactName || 'Sehr geehrte Damen und Herren',
          '{contact_email}': contactEmail,
          '{rfp_title}': rfpData.title,
          '{rfp_description}': rfpData.description,
          '{deadline}': rfpData.deadline || 'Wird noch bekannt gegeben',
          '{project_value}': rfpData.project_value || 'Nicht angegeben',
          '{matter_type}': rfpData.matter_type || 'Allgemein',
          '{sender_name}': senderInfo?.name || 'Ihr Ansprechpartner',
          '{sender_company}': senderInfo?.company || 'Unser Unternehmen',
        };

        // Replace all placeholders
        for (const [placeholder, value] of Object.entries(placeholders)) {
          emailSubject = emailSubject.replace(new RegExp(placeholder, 'g'), value);
          emailBody = emailBody.replace(new RegExp(placeholder, 'g'), value);
        }

        // Send email via Resend with strict 'from' validation
        const rawFrom = (Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev").trim();
        const emailMatch = rawFrom.match(/<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/);
        const fromEmailOnly = emailMatch ? emailMatch[1] : "onboarding@resend.dev";
        const fromName = (senderInfo?.name || "RFP System").trim();
        const fromAddress = `${fromName} <${fromEmailOnly}>`;

        const emailResponse = await resend.emails.send({
          from: fromAddress,
          to: [contactEmail],
          subject: emailSubject,
          html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">${emailBody.replace(/\n/g, '<br>')}</div>`,
        });

        if (emailResponse.error) {
          console.error("Resend error for", contactEmail, emailResponse.error);
          throw new Error(emailResponse.error.message || "Failed to send email");
        }

        console.log("Email sent successfully to:", contactEmail, emailResponse.data);
        emailsSent.push({
          provider: provider.name,
          email: contactEmail,
          messageId: emailResponse.data?.id || null,
        });

      } catch (error) {
        console.error("Failed to send email to provider:", provider.name, error);
        emailsFailed.push({
          provider: provider.name,
          reason: error.message || "Unbekannter Fehler"
        });
      }
    }

    const response = {
      success: emailsFailed.length === 0,
      emailsSent: emailsSent.length,
      emailsFailed: emailsFailed.length,
      details: {
        sent: emailsSent,
        failed: emailsFailed,
      },
    };

    console.log("RFP email sending completed:", response);

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });

  } catch (error: any) {
    console.error("Error in send-rfp-emails function:", error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message || "Internal server error" 
      }),
      {
        status: 500,
        headers: { 
          "Content-Type": "application/json", 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);