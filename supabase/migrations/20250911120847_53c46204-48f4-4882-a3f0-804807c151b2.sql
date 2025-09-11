-- Add new values to mandate_status enum
ALTER TYPE mandate_status ADD VALUE IF NOT EXISTS 'open';
ALTER TYPE mandate_status ADD VALUE IF NOT EXISTS 'rfpd';