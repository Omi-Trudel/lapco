-- Create anbieter_profiles table for law firm profiles
CREATE TABLE public.anbieter_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anbieter_id UUID NOT NULL REFERENCES public.anbieter(id) ON DELETE CASCADE,
  profile_content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(anbieter_id)
);

-- Create European countries enum
CREATE TYPE european_country AS ENUM (
  'Deutschland', 'Österreich', 'Schweiz', 'Frankreich', 'Italien', 'Spanien', 
  'Niederlande', 'Belgien', 'Polen', 'Tschechien', 'Ungarn', 'Slowakei',
  'Slowenien', 'Kroatien', 'Rumänien', 'Bulgarien', 'Griechenland',
  'Portugal', 'Irland', 'Dänemark', 'Schweden', 'Norwegen', 'Finnland',
  'Island', 'Luxemburg', 'Malta', 'Zypern', 'Estland', 'Lettland', 'Litauen'
);

-- Create seniority level enum matching the existing structure
CREATE TYPE seniority_level AS ENUM (
  'Equity Partner', 'Senior Partner', 'Partner', 'Senior Principal Associate',
  'Principal Associate', 'Senior Associate', 'Associate', 'Junior Associate',
  'Senior Trainee', 'Trainee'
);

-- Create anbieter_rate_cards table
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

-- Enable RLS on both tables
ALTER TABLE public.anbieter_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anbieter_rate_cards ENABLE ROW LEVEL SECURITY;

-- RLS policies for anbieter_profiles
CREATE POLICY "Public read access to anbieter profiles" 
ON public.anbieter_profiles FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage anbieter profiles" 
ON public.anbieter_profiles FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for anbieter_rate_cards
CREATE POLICY "Public read access to rate cards" 
ON public.anbieter_rate_cards FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage rate cards" 
ON public.anbieter_rate_cards FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create triggers for updated_at
CREATE TRIGGER update_anbieter_profiles_updated_at
  BEFORE UPDATE ON public.anbieter_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_anbieter_rate_cards_updated_at
  BEFORE UPDATE ON public.anbieter_rate_cards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();