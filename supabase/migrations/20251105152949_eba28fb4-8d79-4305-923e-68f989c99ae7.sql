-- Fix RFP email template defaults
-- "Einladung RfP" should be the default for RFP invitations
-- "Auction Invitation" should not be default (it's only for auctions)

UPDATE rfp_email_templates 
SET is_default = false, updated_at = now()
WHERE name = 'Auction Invitation';

UPDATE rfp_email_templates 
SET is_default = true, updated_at = now()
WHERE name = 'Einladung RfP';