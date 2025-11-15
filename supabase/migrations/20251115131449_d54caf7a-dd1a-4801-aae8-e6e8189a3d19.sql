-- Add 'awarded' status to rfp_status enum
ALTER TYPE rfp_status ADD VALUE IF NOT EXISTS 'awarded';