-- Create timesheet_line_items table to store individual invoice line items
CREATE TABLE IF NOT EXISTS public.timesheet_line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  line_item_id TEXT NOT NULL,
  timesheet_code TEXT NOT NULL,
  line_type TEXT NOT NULL CHECK (line_type IN ('aufwand', 'festpreis', 'cap')),
  line_amount NUMERIC NOT NULL DEFAULT 0,
  entry_date DATE,
  narrative TEXT,
  hours_worked NUMERIC,
  hourly_rate NUMERIC,
  lawyer_name TEXT,
  seniority_level TEXT,
  billing_period TEXT,
  line_hash TEXT NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  archived_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_invoice_id ON public.timesheet_line_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_timesheet_code ON public.timesheet_line_items(timesheet_code);
CREATE INDEX IF NOT EXISTS idx_timesheet_line_items_version ON public.timesheet_line_items(invoice_id, version_number);

-- Enable RLS
ALTER TABLE public.timesheet_line_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for timesheet_line_items
CREATE POLICY "Users can view line items for their mandates"
  ON public.timesheet_line_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices i
      JOIN public.mandates m ON m.id = i.mandate_id
      WHERE i.id = timesheet_line_items.invoice_id
      AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

CREATE POLICY "Users can insert line items for their mandates"
  ON public.timesheet_line_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.invoices i
      JOIN public.mandates m ON m.id = i.mandate_id
      WHERE i.id = timesheet_line_items.invoice_id
      AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

CREATE POLICY "External users can view their anbieter line items"
  ON public.timesheet_line_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices i
      JOIN public.external_user_anbieter eua ON eua.anbieter_id = i.anbieter_id
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE i.id = timesheet_line_items.invoice_id
      AND eu.user_id = auth.uid()
    )
  );

-- Create RPC function to allocate invoice to work packages
CREATE OR REPLACE FUNCTION public.allocate_invoice_to_work_packages(_invoice_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_mandate_id UUID;
  v_anbieter_id UUID;
  v_allocations_created INT := 0;
  v_total_allocated NUMERIC := 0;
  v_line_item RECORD;
  v_work_package_id TEXT;
BEGIN
  -- Get invoice details
  SELECT mandate_id, anbieter_id INTO v_mandate_id, v_anbieter_id
  FROM invoices
  WHERE id = _invoice_id;

  IF v_mandate_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invoice not found'
    );
  END IF;

  -- Loop through line items and match to work packages
  FOR v_line_item IN 
    SELECT * FROM timesheet_line_items
    WHERE invoice_id = _invoice_id AND is_archived = false
  LOOP
    -- Find matching work package by timesheet_code
    SELECT work_package_id INTO v_work_package_id
    FROM mandate_work_packages
    WHERE mandate_id = v_mandate_id
    AND timesheet_code = v_line_item.timesheet_code
    LIMIT 1;

    IF v_work_package_id IS NOT NULL THEN
      -- Create allocation
      INSERT INTO invoice_work_package_allocations (
        invoice_id,
        mandate_id,
        work_package_id,
        timesheet_code,
        allocated_amount,
        allocated_by
      ) VALUES (
        _invoice_id,
        v_mandate_id,
        v_work_package_id,
        v_line_item.timesheet_code,
        v_line_item.line_amount,
        auth.uid()
      );

      v_allocations_created := v_allocations_created + 1;
      v_total_allocated := v_total_allocated + v_line_item.line_amount;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'allocations_created', v_allocations_created,
    'total_allocated', v_total_allocated,
    'mandate_id', v_mandate_id
  );
END;
$$;

-- Create RPC function to deallocate invoice
CREATE OR REPLACE FUNCTION public.deallocate_invoice(_invoice_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_deleted_count INT;
BEGIN
  -- Delete all allocations for this invoice
  DELETE FROM invoice_work_package_allocations
  WHERE invoice_id = _invoice_id;

  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;

  RETURN jsonb_build_object(
    'success', true,
    'allocations_deleted', v_deleted_count
  );
END;
$$;