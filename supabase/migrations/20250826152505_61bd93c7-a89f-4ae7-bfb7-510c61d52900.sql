-- Create matter_types table
CREATE TABLE IF NOT EXISTS public.matter_types (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  matter_type VARCHAR NOT NULL,
  matter_name TEXT NOT NULL,
  matter_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.matter_types ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow public read access to matter_types"
ON public.matter_types
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage matter_types"
ON public.matter_types
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Trigger to keep updated_at in sync
DROP TRIGGER IF EXISTS update_matter_types_updated_at ON public.matter_types;
CREATE TRIGGER update_matter_types_updated_at
BEFORE UPDATE ON public.matter_types
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();