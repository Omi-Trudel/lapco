-- Create timesheet_items table for tracking actual billing data
CREATE TABLE IF NOT EXISTS public.timesheet_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  work_package_id TEXT NOT NULL,
  timesheet_code TEXT NOT NULL,
  entry_date DATE NOT NULL,
  lawyer_name TEXT NOT NULL,
  seniority_level TEXT NOT NULL,
  narrative TEXT NOT NULL,
  hours_worked NUMERIC(10,2) NOT NULL,
  hourly_rate NUMERIC(10,2) NOT NULL,
  billing_amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  external_user_id UUID REFERENCES public.external_users(id) ON DELETE SET NULL,
  import_batch_id UUID,
  imported_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  imported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create timesheet_import_batches table for audit trail
CREATE TABLE IF NOT EXISTS public.timesheet_import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mandate_id UUID NOT NULL REFERENCES public.mandates(id) ON DELETE CASCADE,
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  import_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  imported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  source_file_name TEXT,
  total_items INTEGER NOT NULL DEFAULT 0,
  total_billing_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'failed', 'partial')),
  error_log JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add foreign key for import_batch_id after table creation
ALTER TABLE public.timesheet_items 
ADD CONSTRAINT fk_timesheet_import_batch 
FOREIGN KEY (import_batch_id) REFERENCES public.timesheet_import_batches(id) ON DELETE SET NULL;

-- Add WIP tracking columns to mandate_work_packages
ALTER TABLE public.mandate_work_packages
ADD COLUMN IF NOT EXISTS wip_total_billed NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS wip_last_updated_at TIMESTAMP WITH TIME ZONE;

-- Add WIP tracking columns to external_work_package_submissions
ALTER TABLE public.external_work_package_submissions
ADD COLUMN IF NOT EXISTS wip_total_billed NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS wip_last_updated_at TIMESTAMP WITH TIME ZONE;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_timesheet_items_work_package ON public.timesheet_items(work_package_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_items_mandate ON public.timesheet_items(mandate_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_items_anbieter ON public.timesheet_items(anbieter_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_items_entry_date ON public.timesheet_items(entry_date);
CREATE INDEX IF NOT EXISTS idx_timesheet_items_batch ON public.timesheet_items(import_batch_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_batches_mandate ON public.timesheet_import_batches(mandate_id);

-- Enable RLS on new tables
ALTER TABLE public.timesheet_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timesheet_import_batches ENABLE ROW LEVEL SECURITY;

-- RLS Policies for timesheet_items
CREATE POLICY "Mandate owners can view timesheet items"
  ON public.timesheet_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = timesheet_items.mandate_id AND m.owner_id = auth.uid()
    )
  );

CREATE POLICY "Mandate members can view timesheet items"
  ON public.timesheet_items FOR SELECT
  USING (
    is_member_of_mandate(mandate_id, auth.uid())
  );

CREATE POLICY "External users can view their anbieter timesheet items"
  ON public.timesheet_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.external_user_anbieter eua
      JOIN public.external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = timesheet_items.anbieter_id 
        AND eu.user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can insert timesheet items"
  ON public.timesheet_items FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Mandate owners can delete timesheet items"
  ON public.timesheet_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = timesheet_items.mandate_id AND m.owner_id = auth.uid()
    )
  );

-- RLS Policies for timesheet_import_batches
CREATE POLICY "Mandate owners can view import batches"
  ON public.timesheet_import_batches FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = timesheet_import_batches.mandate_id AND m.owner_id = auth.uid()
    )
  );

CREATE POLICY "Mandate members can view import batches"
  ON public.timesheet_import_batches FOR SELECT
  USING (
    is_member_of_mandate(mandate_id, auth.uid())
  );

CREATE POLICY "Authenticated users can create import batches"
  ON public.timesheet_import_batches FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Function to update WIP totals for a work package
CREATE OR REPLACE FUNCTION public.update_work_package_wip_total(_mandate_id UUID, _work_package_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  total_billed NUMERIC;
  last_import TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Calculate total billed for this work package
  SELECT 
    COALESCE(SUM(billing_amount), 0),
    MAX(imported_at)
  INTO total_billed, last_import
  FROM public.timesheet_items
  WHERE mandate_id = _mandate_id 
    AND work_package_id = _work_package_id;
  
  -- Update mandate_work_packages
  UPDATE public.mandate_work_packages
  SET 
    wip_total_billed = total_billed,
    wip_last_updated_at = last_import,
    updated_at = now()
  WHERE mandate_id = _mandate_id 
    AND work_package_id = _work_package_id;
    
END;
$$;

-- Function to update all WIP totals for a mandate
CREATE OR REPLACE FUNCTION public.update_mandate_wip_totals(_mandate_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Update all work packages in this mandate
  UPDATE public.mandate_work_packages mwp
  SET 
    wip_total_billed = COALESCE(wp_totals.total_billed, 0),
    wip_last_updated_at = wp_totals.last_import,
    updated_at = now()
  FROM (
    SELECT 
      work_package_id,
      SUM(billing_amount) as total_billed,
      MAX(imported_at) as last_import
    FROM public.timesheet_items
    WHERE mandate_id = _mandate_id
    GROUP BY work_package_id
  ) wp_totals
  WHERE mwp.mandate_id = _mandate_id 
    AND mwp.work_package_id = wp_totals.work_package_id;
    
END;
$$;

-- Trigger to auto-update WIP totals when timesheet items are inserted/updated/deleted
CREATE OR REPLACE FUNCTION public.trigger_update_wip_on_timesheet_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM update_work_package_wip_total(OLD.mandate_id, OLD.work_package_id);
    RETURN OLD;
  ELSE
    PERFORM update_work_package_wip_total(NEW.mandate_id, NEW.work_package_id);
    RETURN NEW;
  END IF;
END;
$$;

CREATE TRIGGER update_wip_on_timesheet_insert
  AFTER INSERT ON public.timesheet_items
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_update_wip_on_timesheet_change();

CREATE TRIGGER update_wip_on_timesheet_update
  AFTER UPDATE ON public.timesheet_items
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_update_wip_on_timesheet_change();

CREATE TRIGGER update_wip_on_timesheet_delete
  AFTER DELETE ON public.timesheet_items
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_update_wip_on_timesheet_change();