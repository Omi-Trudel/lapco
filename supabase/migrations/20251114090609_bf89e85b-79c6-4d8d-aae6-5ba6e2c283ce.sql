-- Create invoice_allocations table to track allocation of invoice line items to work packages
CREATE TABLE IF NOT EXISTS public.invoice_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  line_item_id UUID NOT NULL REFERENCES public.invoice_line_items(id) ON DELETE CASCADE,
  mandate_id UUID NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  work_package_id TEXT NOT NULL,
  timesheet_code TEXT NOT NULL,
  allocated_amount NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reversed')),
  allocated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  allocated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_invoice_allocations_invoice_id ON public.invoice_allocations(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_allocations_mandate_work_package ON public.invoice_allocations(mandate_id, work_package_id);
CREATE INDEX IF NOT EXISTS idx_invoice_allocations_line_item ON public.invoice_allocations(line_item_id);

-- Enable RLS
ALTER TABLE public.invoice_allocations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view allocations for their organization's mandates"
  ON public.invoice_allocations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      JOIN public.organization_users ou ON ou.organization_id = m.organization_id
      WHERE m.id = invoice_allocations.mandate_id
        AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create allocations for their organization's mandates"
  ON public.invoice_allocations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.mandates m
      JOIN public.organization_users ou ON ou.organization_id = m.organization_id
      WHERE m.id = invoice_allocations.mandate_id
        AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update allocations for their organization's mandates"
  ON public.invoice_allocations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      JOIN public.organization_users ou ON ou.organization_id = m.organization_id
      WHERE m.id = invoice_allocations.mandate_id
        AND ou.user_id = auth.uid()
    )
  );

-- Function to allocate invoice line items to work packages
CREATE OR REPLACE FUNCTION public.allocate_invoice_to_work_packages(
  _invoice_id UUID,
  _allocated_by UUID DEFAULT auth.uid()
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_mandate_id UUID;
  v_line_item RECORD;
  v_allocation_count INTEGER := 0;
  v_total_allocated NUMERIC := 0;
  v_errors TEXT[] := '{}';
BEGIN
  -- Get mandate_id from invoice
  SELECT mandate_id INTO v_mandate_id
  FROM invoices
  WHERE id = _invoice_id;
  
  IF v_mandate_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Invoice not found or has no mandate'
    );
  END IF;
  
  -- Loop through approved line items
  FOR v_line_item IN 
    SELECT * FROM invoice_line_items
    WHERE invoice_id = _invoice_id
      AND status = 'approved'
      AND timesheet_code IS NOT NULL
  LOOP
    -- Check if work package exists with this timesheet code
    IF EXISTS (
      SELECT 1 FROM mandate_work_packages
      WHERE mandate_id = v_mandate_id
        AND timesheet_code = v_line_item.timesheet_code
    ) THEN
      -- Create allocation record
      INSERT INTO invoice_allocations (
        invoice_id,
        line_item_id,
        mandate_id,
        work_package_id,
        timesheet_code,
        allocated_amount,
        allocated_by
      )
      SELECT
        _invoice_id,
        v_line_item.id,
        v_mandate_id,
        mwp.work_package_id,
        v_line_item.timesheet_code,
        v_line_item.line_amount,
        _allocated_by
      FROM mandate_work_packages mwp
      WHERE mwp.mandate_id = v_mandate_id
        AND mwp.timesheet_code = v_line_item.timesheet_code
      ON CONFLICT DO NOTHING;
      
      -- Update work package WIP total
      UPDATE mandate_work_packages
      SET 
        wip_total_billed = COALESCE(wip_total_billed, 0) + v_line_item.line_amount,
        wip_last_updated_at = now(),
        updated_at = now()
      WHERE mandate_id = v_mandate_id
        AND timesheet_code = v_line_item.timesheet_code;
      
      v_allocation_count := v_allocation_count + 1;
      v_total_allocated := v_total_allocated + v_line_item.line_amount;
    ELSE
      v_errors := array_append(v_errors, 
        'No work package found for timesheet code: ' || v_line_item.timesheet_code
      );
    END IF;
  END LOOP;
  
  RETURN jsonb_build_object(
    'success', true,
    'allocations_created', v_allocation_count,
    'total_allocated', v_total_allocated,
    'mandate_id', v_mandate_id,
    'errors', v_errors
  );
END;
$$;

-- Function to deallocate invoice (reverse allocation)
CREATE OR REPLACE FUNCTION public.deallocate_invoice(
  _invoice_id UUID
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_allocation RECORD;
  v_deallocation_count INTEGER := 0;
BEGIN
  -- Loop through active allocations
  FOR v_allocation IN 
    SELECT * FROM invoice_allocations
    WHERE invoice_id = _invoice_id
      AND status = 'active'
  LOOP
    -- Subtract amount from work package WIP
    UPDATE mandate_work_packages
    SET 
      wip_total_billed = GREATEST(0, COALESCE(wip_total_billed, 0) - v_allocation.allocated_amount),
      updated_at = now()
    WHERE mandate_id = v_allocation.mandate_id
      AND work_package_id = v_allocation.work_package_id;
    
    -- Mark allocation as reversed
    UPDATE invoice_allocations
    SET 
      status = 'reversed',
      updated_at = now()
    WHERE id = v_allocation.id;
    
    v_deallocation_count := v_deallocation_count + 1;
  END LOOP;
  
  RETURN jsonb_build_object(
    'success', true,
    'deallocations_count', v_deallocation_count
  );
END;
$$;