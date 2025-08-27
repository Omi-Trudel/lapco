-- Add pricing column to work_packages table
ALTER TABLE public.work_packages 
ADD COLUMN pricing text CHECK (pricing IN ('Aufwand', 'Festpreis', 'Cap')) DEFAULT 'Aufwand';