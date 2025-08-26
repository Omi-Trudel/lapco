-- Create criteria table for rating categories
CREATE TABLE public.rating_criteria (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name varchar NOT NULL UNIQUE,
  description text,
  weight numeric NOT NULL DEFAULT 0.1,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.rating_criteria ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active criteria
CREATE POLICY "Allow public read access to active criteria" 
ON public.rating_criteria 
FOR SELECT 
USING (is_active = true);

-- Allow admins to manage criteria
CREATE POLICY "Admins can manage criteria" 
ON public.rating_criteria 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Insert default criteria with weights
INSERT INTO public.rating_criteria (name, description, weight, display_order) VALUES
('Operative Effizienz', 'Efficiency in day-to-day operations', 0.10, 1),
('Erreichbarkeit', 'Availability and accessibility', 0.10, 2),
('Reaktionsgeschwindigkeit', 'Speed of response to requests', 0.15, 3),
('Problemlösungskompetenz', 'Ability to solve complex problems', 0.20, 4),
('Rechtliche Kompetenz', 'Legal expertise and knowledge', 0.20, 5),
('Nutzung von Technologie', 'Use of modern technology and tools', 0.10, 6),
('Projektmanagementkompetenz', 'Project management capabilities', 0.10, 7),
('Value for Money', 'Cost-effectiveness and value proposition', 0.05, 8);

-- Add trigger for updated_at
CREATE TRIGGER update_rating_criteria_updated_at
BEFORE UPDATE ON public.rating_criteria
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();