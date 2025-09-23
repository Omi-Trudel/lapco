-- Insert auction invitation email template
INSERT INTO public.rfp_email_templates (
  name,
  subject,
  body,
  placeholders,
  is_default,
  created_by
) VALUES (
  'Auction Invitation',
  'Einladung zur Reverse Auction: {auction_title}',
  '<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Auction Invitation</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Einladung zur Reverse Auction</h2>
        
        <p>Sehr geehrte Damen und Herren von {anbieter_name},</p>
        
        <p>Sie sind herzlich eingeladen, an unserer Reverse Auction teilzunehmen:</p>
        
        <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #2563eb;">{auction_title}</h3>
            <p><strong>Start:</strong> {auction_start_time}</p>
            <p><strong>Ende:</strong> {auction_end_time}</p>
            <p><strong>Währung:</strong> {currency}</p>
        </div>
        
        <h3>Nächste Schritte:</h3>
        <ol>
            <li>Klicken Sie auf den unten stehenden Link, um zur Auktions-Lobby zu gelangen</li>
            <li>Melden Sie sich mit Ihren Zugangsdaten an</li>
            <li>Warten Sie in der Lobby auf den Auktionsstart</li>
            <li>Nehmen Sie aktiv an der Auktion teil</li>
        </ol>
        
        <div style="text-align: center; margin: 30px 0;">
            <a href="{auction_url}" 
               style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Zur Auktions-Lobby
            </a>
        </div>
        
        <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; padding: 16px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #92400e;">Wichtige Hinweise:</h4>
            <ul style="margin-bottom: 0;">
                <li>Bitte treten Sie spätestens 15 Minuten vor Auktionsstart der Lobby bei</li>
                <li>Stellen Sie sicher, dass Ihre Internetverbindung stabil ist</li>
                <li>Anti-Sniping-Regel: Gebote in den letzten 5 Minuten verlängern die Auktion automatisch</li>
                <li>Bei technischen Problemen kontaktieren Sie uns umgehend</li>
            </ul>
        </div>
        
        <p>Bei Rückfragen stehen wir Ihnen gerne zur Verfügung.</p>
        
        <p>Mit freundlichen Grüßen,<br>
        Ihr eRfP-Team</p>
        
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="font-size: 12px; color: #6b7280;">
            Dies ist eine automatisch generierte E-Mail. Bitte antworten Sie nicht direkt auf diese Nachricht.
        </p>
    </div>
</body>
</html>',
  '["auction_title", "anbieter_name", "auction_start_time", "auction_end_time", "auction_url", "currency"]'::jsonb,
  true,
  '00000000-0000-0000-0000-000000000000'
) ON CONFLICT (name) DO UPDATE SET
  subject = EXCLUDED.subject,
  body = EXCLUDED.body,
  placeholders = EXCLUDED.placeholders,
  updated_at = now();