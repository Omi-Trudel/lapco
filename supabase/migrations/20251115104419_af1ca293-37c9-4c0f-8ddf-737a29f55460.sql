-- Create organizational_units table for managing departments and entities
CREATE TABLE IF NOT EXISTS public.organizational_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  unit_type TEXT NOT NULL CHECK (unit_type IN ('department', 'entity')),
  unit_name TEXT NOT NULL,
  unit_code TEXT,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_org_units_organization ON public.organizational_units(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_units_active ON public.organizational_units(is_active) WHERE is_active = true;

-- Add new columns to budget_allocations for multi-dimensional tracking
ALTER TABLE public.budget_allocations 
  ADD COLUMN IF NOT EXISTS matter_type TEXT,
  ADD COLUMN IF NOT EXISTS region TEXT,
  ADD COLUMN IF NOT EXISTS organizational_unit_id UUID REFERENCES public.organizational_units(id);

-- Migrate existing data: Convert allocation_type='matter_type' records
UPDATE public.budget_allocations 
SET matter_type = allocation_key 
WHERE allocation_type = 'matter_type' AND matter_type IS NULL;

-- Migrate existing data: Convert allocation_type='region' records  
UPDATE public.budget_allocations
SET region = allocation_key
WHERE allocation_type = 'region' AND region IS NULL;

-- Drop old columns after migration
ALTER TABLE public.budget_allocations
  DROP COLUMN IF EXISTS allocation_type,
  DROP COLUMN IF EXISTS allocation_key;

-- Make matter_type required
ALTER TABLE public.budget_allocations
  ALTER COLUMN matter_type SET NOT NULL;

-- Add RLS policies for organizational_units
ALTER TABLE public.organizational_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view organizational units in their organization"
  ON public.organizational_units FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_users ou
      WHERE ou.organization_id = organizational_units.organization_id
        AND ou.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage organizational units"
  ON public.organizational_units FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_users ou
      WHERE ou.organization_id = organizational_units.organization_id
        AND ou.user_id = auth.uid()
        AND ou.role = 'admin'
    )
  );