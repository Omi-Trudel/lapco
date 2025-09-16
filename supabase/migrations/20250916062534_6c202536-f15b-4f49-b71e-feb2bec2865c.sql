-- Drop the existing enum and recreate with correct values
DROP TYPE IF EXISTS seniority_level CASCADE;

-- Create the correct seniority level enum matching the work package drawer
CREATE TYPE seniority_level AS ENUM (
  'Equity Partner', 'Partner', 'Counsel', 'Associate 8', 'Associate 7',
  'Associate 6', 'Associate 5', 'Associate 4', 'Associate 3', 'Associate 2', 'Associate 1'
);

-- Recreate the table with the updated enum
DROP TABLE IF EXISTS public.anbieter_rate_cards CASCADE;

CREATE TABLE public.anbieter_rate_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  matter_type VARCHAR NOT NULL,
  jurisdiction european_country NOT NULL,
  seniority_level seniority_level NOT NULL,
  hourly_rate NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(anbieter_id, matter_type, jurisdiction, seniority_level)
);

-- Enable RLS
ALTER TABLE public.anbieter_rate_cards ENABLE ROW LEVEL SECURITY;

-- Recreate RLS policies
CREATE POLICY "Public read access to rate cards" 
ON public.anbieter_rate_cards FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage rate cards" 
ON public.anbieter_rate_cards FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Recreate trigger
CREATE TRIGGER update_anbieter_rate_cards_updated_at
  BEFORE UPDATE ON public.anbieter_rate_cards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();