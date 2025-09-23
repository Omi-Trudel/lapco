-- Fix auction status constraint to include all application-used statuses
ALTER TABLE auctions DROP CONSTRAINT IF EXISTS auctions_status_check;
ALTER TABLE auctions DROP CONSTRAINT IF EXISTS auction_status_check;

-- Add updated constraint with all required status values
ALTER TABLE auctions 
ADD CONSTRAINT auctions_status_check 
CHECK (status IN ('setup', 'scheduled', 'lobby', 'active', 'running', 'paused', 'ended', 'cancelled'));