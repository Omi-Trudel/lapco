-- Sync line item version numbers with their parent invoices
-- This fixes existing line items that have mismatched version_number

UPDATE timesheet_line_items tli
SET 
  version_number = inv.version_number,
  updated_at = NOW()
FROM invoices inv
WHERE tli.invoice_id = inv.id
  AND tli.version_number != inv.version_number;