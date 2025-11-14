-- Add column to track original line item IDs in history table
ALTER TABLE timesheet_line_items_history 
ADD COLUMN IF NOT EXISTS original_line_item_id UUID;

COMMENT ON COLUMN timesheet_line_items_history.original_line_item_id 
IS 'UUID of the original timesheet_line_items record before archival';

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_history_original_line_item_id 
ON timesheet_line_items_history(original_line_item_id);