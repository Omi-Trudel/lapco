-- Add zusammenfassung field to RFPs table
ALTER TABLE public.rfps 
ADD COLUMN zusammenfassung TEXT;