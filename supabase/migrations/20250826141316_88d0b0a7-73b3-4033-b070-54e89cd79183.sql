-- Create specializations table
CREATE TABLE public.specializations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name varchar NOT NULL UNIQUE,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.specializations ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active specializations
CREATE POLICY "Allow public read access to active specializations" 
ON public.specializations 
FOR SELECT 
USING (is_active = true);

-- Allow admins to manage specializations
CREATE POLICY "Admins can manage specializations" 
ON public.specializations 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Insert default specializations
INSERT INTO public.specializations (name, description) VALUES
('M&A', 'Mergers and Acquisitions'),
('Litigation', 'Legal disputes and court proceedings'),
('Financing', 'Financial transactions and funding'),
('IT', 'Information Technology and data protection');

-- Add trigger for updated_at
CREATE TRIGGER update_specializations_updated_at
BEFORE UPDATE ON public.specializations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();