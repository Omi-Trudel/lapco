-- Create mandate_work_packages table for individual work package storage
CREATE TABLE public.mandate_work_packages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mandate_id UUID NOT NULL,
  work_package_id TEXT NOT NULL, -- UUID as text for compatibility with existing JSON ids
  title TEXT NOT NULL,
  description TEXT,
  
  -- Phase/Bucket assignment
  phase_id TEXT,
  bucket_id TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  
  -- Status and ownership
  status TEXT NOT NULL DEFAULT 'open',
  owner_id UUID,
  deadline TIMESTAMP WITH TIME ZONE,
  
  -- Scope definition (always arrays, never null)
  in_scope TEXT[] NOT NULL DEFAULT '{}',
  out_of_scope TEXT[] NOT NULL DEFAULT '{}',
  questions TEXT[] NOT NULL DEFAULT '{}',
  assumptions TEXT,
  
  -- Pricing information
  pricing_type TEXT NOT NULL DEFAULT 'aufwand',
  fee_model TEXT, -- Legacy compatibility
  pricing TEXT, -- Legacy compatibility
  currency TEXT NOT NULL DEFAULT 'EUR',
  
  -- Financial details (stored as JSONB for flexibility)
  pricing_details JSONB NOT NULL DEFAULT '{"currency": "EUR", "hourly_rates": {}, "total_amount": null, "cap_amount": null}',
  
  -- Additional fields
  external_comments TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Sync tracking
  last_synced_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  sync_version INTEGER NOT NULL DEFAULT 1
);

-- Add indexes for performance
CREATE INDEX idx_mandate_work_packages_mandate_id ON public.mandate_work_packages(mandate_id);
CREATE INDEX idx_mandate_work_packages_work_package_id ON public.mandate_work_packages(work_package_id);
CREATE UNIQUE INDEX idx_mandate_work_packages_unique ON public.mandate_work_packages(mandate_id, work_package_id);

-- Enable RLS
ALTER TABLE public.mandate_work_packages ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (similar to existing mandate policies)
CREATE POLICY "Owners can manage their mandate work packages" 
ON public.mandate_work_packages 
FOR ALL
USING (EXISTS (
  SELECT 1 FROM mandates m 
  WHERE m.id = mandate_work_packages.mandate_id 
  AND m.owner_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM mandates m 
  WHERE m.id = mandate_work_packages.mandate_id 
  AND m.owner_id = auth.uid()
));

CREATE POLICY "Members can view mandate work packages" 
ON public.mandate_work_packages 
FOR SELECT
USING (is_member_of_mandate(mandate_id, auth.uid()));

-- Create trigger for updated_at
CREATE TRIGGER update_mandate_work_packages_updated_at
BEFORE UPDATE ON public.mandate_work_packages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();