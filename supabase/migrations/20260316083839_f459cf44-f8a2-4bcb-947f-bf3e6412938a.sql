-- Add 'instructed' to mandate_status enum
ALTER TYPE mandate_status ADD VALUE IF NOT EXISTS 'instructed';
