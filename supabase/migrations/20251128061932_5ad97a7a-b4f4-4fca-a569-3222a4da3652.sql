-- Create function to get approved WIP amounts by timesheet code for a mandate
CREATE OR REPLACE FUNCTION public.get_approved_wip_by_mandate(_mandate_id uuid)
RETURNS TABLE(timesheet_code text, approved_total numeric)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    tli.timesheet_code,
    SUM(tli.line_amount) as approved_total
  FROM timesheet_line_items tli
  JOIN invoices i ON i.id = tli.invoice_id
  WHERE i.mandate_id = _mandate_id
    AND tli.status = 'approved'
    AND tli.timesheet_code IS NOT NULL
  GROUP BY tli.timesheet_code;
$$;