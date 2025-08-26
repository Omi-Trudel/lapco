-- Create size_categories table
CREATE TABLE public.size_categories (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name varchar NOT NULL UNIQUE,
  description text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.size_categories ENABLE ROW LEVEL SECURITY;

-- Allow public read access to active size categories
CREATE POLICY "Allow public read access to active size categories" 
ON public.size_categories 
FOR SELECT 
USING (is_active = true);

-- Allow admins to manage size categories
CREATE POLICY "Admins can manage size categories" 
ON public.size_categories 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Insert default size categories
INSERT INTO public.size_categories (name, description, display_order) VALUES
('Global', 'Large international law firms', 1),
('Regional', 'Regional or national law firms', 2),
('Specialized', 'Boutique or specialized firms', 3);

-- Add trigger for updated_at
CREATE TRIGGER update_size_categories_updated_at
BEFORE UPDATE ON public.size_categories
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();