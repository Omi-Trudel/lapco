import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.55.0";
import { Resend } from "npm:resend@2.0.0";
import { format, parseISO } from "npm:date-fns@3.6.0";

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
  rfpId?: string; // RFP ID to link invitations
  baseUrl?: string; // Frontend base URL for deep links
  selectedProviders: string[]; // Array of provider IDs
  templateId?: string; // Optional template ID, use default if not provided
  senderInfo?: {
    name?: string;
    company?: string;
  };
}

// Fallback token generator (base64url) in case DB RPC is unavailable
function generateAccessToken(bytes = 32): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  let binary = '';
  for (const b of arr) binary += String.fromCharCode(b);
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/,'');
}

/**
 * Formatiert ein ISO-Datum in deutsches Format: dd.mm.yyyy, hh:mm
 * @param isoDate ISO-String oder undefined
 * @returns Formatiertes Datum oder Fallback-Text
 */
function formatDeadline(isoDate?: string): string {
  if (!isoDate) {
    return 'Wird noch bekannt gegeben';
  }
  
  try {
    const date = parseISO(isoDate);
    // Format: dd.mm.yyyy, hh:mm (z.B. 15.03.2025, 14:30)
    return format(date, 'dd.MM.yyyy, HH:mm');
  } catch (error) {
    console.error('Error formatting deadline:', error);
    return isoDate; // Fallback: Zeige Original-Datum
  }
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

    const { rfpData, rfpId, baseUrl, selectedProviders, templateId, senderInfo }: SendRFPEmailsRequest = await req.json();

    console.log("RFP Email Request Data:", { 
      rfpId, 
      baseUrl, 
      selectedProviders, 
      rfpTitle: rfpData?.title,
      providersCount: selectedProviders?.length 
    });

    // Extract inviting user from JWT (if available)
    const authHeader = req.headers.get("authorization") || req.headers.get("Authorization") || "";
    let invitedBy: string | null = null;
    try {
      const token = authHeader.split(" ")[1];
      if (token) {
        const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
        invitedBy = payload.sub || null;
        console.log("Extracted user ID from JWT:", invitedBy);
      }
    } catch (e) {
      console.warn("Failed to extract user from JWT:", e);
    }

    const originFromHeader = req.headers.get("origin") || req.headers.get("referer") || "";
    const appBaseUrl = (baseUrl || originFromHeader || "").replace(/\/$/, "");
    console.log("Using base URL:", appBaseUrl);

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

    // Get provider details including contact information and invitation emails
    const { data: providers, error: providersError } = await supabase
      .from('anbieter')
      .select('id, name, ansprechpartner, invitation_emails')
      .in('id', selectedProviders);

    if (providersError) {
      console.error("Error fetching providers:", providersError);
      throw new Error("Failed to fetch provider details");
    }

    const emailsSent = [];
    const emailsFailed = [];

    // Preload invitations for deep links
    const invitationMap = new Map<string, { id: string; access_token: string }>();
    if (rfpId) {
      console.log("Loading existing invitations for RFP:", rfpId);
      const { data: invitations, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id, anbieter_id, access_token')
        .eq('rfp_id', rfpId)
        .in('anbieter_id', selectedProviders);
      if (invError) {
        console.error('Failed to preload invitations:', invError);
      } else {
        console.log("Found existing invitations:", invitations?.length || 0);
        for (const inv of (invitations || [])) {
          invitationMap.set(inv.anbieter_id, { id: inv.id, access_token: inv.access_token });
        }
      }
    } else {
      console.warn("No rfpId provided, cannot create invitation links");
    }

    // Fetch RFP data to extract conflict check settings and deadline
    let rfpSettings = null;
    if (rfpId) {
      const { data: rfpData, error: rfpError } = await supabase
        .from('rfps')
        .select('step_data')
        .eq('id', rfpId)
        .single();
      
      if (!rfpError && rfpData) {
        rfpSettings = rfpData.step_data;
        console.log("RFP Settings loaded:", rfpSettings);
      } else {
        console.warn("Could not load RFP settings:", rfpError);
      }
    }

    // Send emails to each provider
    for (const provider of providers) {
      try {
        let contactName = null;
        let recipientEmails: string[] = [];

        // Use invitation_emails if available, otherwise fall back to ansprechpartner
        const invEmails = provider.invitation_emails as string[] | null;
        if (invEmails && invEmails.length > 0) {
          recipientEmails = [...invEmails];
          console.log(`Using ${invEmails.length} invitation_emails for provider:`, provider.name);
        }

        // Parse contact information from ansprechpartner field (fallback or for contactName)
        if (provider.ansprechpartner) {
          try {
            const contactData = JSON.parse(provider.ansprechpartner);
            contactName = contactData.name;
            if (recipientEmails.length === 0 && contactData.email) {
              recipientEmails = [contactData.email];
            }
          } catch (e) {
            console.warn("Failed to parse contact data for provider:", provider.id);
          }
        }

        if (recipientEmails.length === 0) {
          console.warn("No email found for provider:", provider.name);
          emailsFailed.push({
            provider: provider.name,
            reason: "Keine E-Mail-Adresse verfügbar"
          });
          continue;
        }

        const contactEmail = recipientEmails[0]; // primary for placeholders

        // Replace placeholders in template
        let emailSubject = template.subject;
        let emailBody = template.body;

        const placeholders = {
          '{company_name}': provider.name,
          '{contact_name}': contactName || 'Sehr geehrte Damen und Herren',
          '{contact_email}': contactEmail,
          '{rfp_title}': rfpData.title,
          '{rfp_description}': rfpData.description,
          '{deadline}': formatDeadline(rfpData.deadline),
          '{project_value}': rfpData.project_value || 'Nicht angegeben',
          '{matter_type}': rfpData.matter_type || 'Allgemein',
          '{sender_name}': senderInfo?.name || 'Ihr Ansprechpartner',
          '{sender_company}': senderInfo?.company || 'Unser Unternehmen',
        } as Record<string, string>;

        // Replace standard placeholders (case-insensitive)
        for (const [placeholder, value] of Object.entries(placeholders)) {
          // Escape special regex characters and add case-insensitive flag
          const escapedPlaceholder = placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          emailSubject = emailSubject.replace(new RegExp(escapedPlaceholder, 'gi'), value);
          emailBody = emailBody.replace(new RegExp(escapedPlaceholder, 'gi'), value);
        }

        // Build deep links if an invitation exists (or can be created)
        let authLink: string | null = null;
        let boardLink: string | null = null;
        let externalDashboardLink: string | null = null;
        if (rfpId && appBaseUrl) {
          let invitation = invitationMap.get(provider.id);
          if (!invitation) {
            // Try to create invitation if missing
            console.log("Creating new invitation for provider:", provider.name, provider.id);
            try {
              // Try DB RPC first, then fallback to local generator
              let tokenData: string | null = null;
              const { data: rpcToken, error: tokenError } = await supabase.rpc('generate_access_token');
              if (tokenError || !rpcToken) {
                console.error('Error generating access token via RPC, falling back to local generator:', tokenError);
                tokenData = generateAccessToken();
              } else {
                tokenData = rpcToken;
              }

              console.log("Generated access token:", tokenData.substring(0, 10) + "...");
              
              // Extract conflict check and deadline settings from RFP
              const conflictCheckRequired = (typeof (rfpSettings as any)?.conflictCheck !== 'undefined')
                ? Boolean((rfpSettings as any).conflictCheck)
                : Boolean((rfpData as any)?.conflictCheck);
              const deadline = (rfpSettings as any)?.einreichungsfrist || rfpData.deadline;
              
              console.log("Creating invitation with conflict_check_required:", conflictCheckRequired, "deadline:", deadline);
              
              const { data: newInv, error: insertError } = await supabase
                .from('rfp_invitations')
                .insert({
                  rfp_id: rfpId,
                  anbieter_id: provider.id,
                  access_token: tokenData,
                  invited_by: invitedBy || null,
                  invitation_title: rfpData.title,
                  invitation_description: rfpData.description,
                  conflict_check_required: conflictCheckRequired,
                  einreichungsfrist: deadline,
                })
                .select('id, access_token')
                .single();
              if (insertError) {
                console.error('Error creating invitation:', insertError);
                throw insertError;
              }
              if (newInv) {
                console.log("Successfully created invitation:", newInv.id);
                invitation = { id: newInv.id, access_token: newInv.access_token };
                invitationMap.set(provider.id, invitation);
              }
            } catch (e) {
              console.error('Could not create invitation for provider', provider.id, e);
            }
          }

          if (invitation) {
            authLink = `${appBaseUrl}/external/auth?token=${invitation.access_token}`;
            boardLink = `${appBaseUrl}/external/rfp/${rfpId}/board?token=${invitation.access_token}`;
            externalDashboardLink = `${appBaseUrl}/external/dashboard?token=${invitation.access_token}`;

            // Single Token Authority: Always use invitation token for all links
            boardLink = `${appBaseUrl}/external/anbieter-board/${rfpId}/${provider.id}?token=${invitation.access_token}`;
            console.log("Using Single Token Authority - invitation token for all links for", provider.name);

            console.log("Generated links for", provider.name, ":", { authLink, boardLink, externalDashboardLink });

            // Allow templates to include placeholders if desired (case-insensitive)
            emailSubject = emailSubject.replace(/\{auth_link\}/gi, authLink);
            emailBody = emailBody.replace(/\{auth_link\}/gi, authLink);
            emailSubject = emailSubject.replace(/\{board_link\}/gi, boardLink);
            emailBody = emailBody.replace(/\{board_link\}/gi, boardLink);
            emailSubject = emailSubject.replace(/\{external_dashboard_link\}/gi, externalDashboardLink);
            emailBody = emailBody.replace(/\{external_dashboard_link\}/gi, externalDashboardLink);

            // Always append links to body to ensure visibility
            emailBody += `\n\n--- RFP Zugang ---\nPortal-Zugang: ${authLink}\nExternal Dashboard: ${externalDashboardLink}\nDirekt zum Kanban-Board: ${boardLink}`;
          } else {
            console.warn("No invitation created/found for provider:", provider.name);
          }
        } else {
          console.warn("Cannot create deep links - missing rfpId or baseUrl:", { rfpId, appBaseUrl });
        }

        // Send email via Resend with strict 'from' validation
        const rawFrom = (Deno.env.get("RESEND_FROM_EMAIL") || "onboarding@resend.dev").trim();
        const emailMatch = rawFrom.match(/<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/);
        const fromEmailOnly = emailMatch ? emailMatch[1] : "onboarding@resend.dev";
        const fromName = (senderInfo?.name || "RFP System").trim();
        const fromAddress = `${fromName} <${fromEmailOnly}>`;

        // Send to all recipient emails
        for (const toEmail of recipientEmails) {
          const emailResponse = await resend.emails.send({
            from: fromAddress,
            to: [toEmail],
            subject: emailSubject,
            html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto;">
              ${emailBody.replace(/\n/g, '<br>')}
            </div>`,
          });

          if (emailResponse.error) {
            console.error("Resend error for", toEmail, emailResponse.error);
            emailsFailed.push({
              provider: provider.name,
              reason: `${toEmail}: ${emailResponse.error.message || "Failed to send email"}`
            });
            continue;
          }

          console.log("Email sent successfully to:", toEmail, emailResponse.data);
          emailsSent.push({
            provider: provider.name,
            email: toEmail,
            messageId: emailResponse.data?.id || null,
          });
        }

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