-- Add matter_type column to mandates table
ALTER TABLE public.mandates 
ADD COLUMN matter_type text;

-- Update existing mandates with their derived matter types
UPDATE public.mandates 
SET matter_type = CASE 
    WHEN LOWER(title) LIKE '%m&a%' OR LOWER(title) LIKE '%merger%' OR LOWER(title) LIKE '%acquisition%' OR LOWER(title) LIKE '%übernahme%' THEN 'M&A'
    WHEN LOWER(title) LIKE '%litigation%' OR LOWER(title) LIKE '%dispute%' OR LOWER(title) LIKE '%streit%' OR LOWER(title) LIKE '%prozess%' THEN 'Litigation'
    WHEN LOWER(title) LIKE '%contract%' OR LOWER(title) LIKE '%vertrag%' THEN 'Contract'
    WHEN LOWER(title) LIKE '%compliance%' OR LOWER(title) LIKE '%regulatory%' THEN 'Compliance'
    WHEN LOWER(title) LIKE '%employment%' OR LOWER(title) LIKE '%arbeitsrecht%' THEN 'Employment'
    WHEN LOWER(title) LIKE '%corporate%' OR LOWER(title) LIKE '%gesellschaftsrecht%' THEN 'Corporate'
    WHEN LOWER(title) LIKE '%real estate%' OR LOWER(title) LIKE '%immobilien%' THEN 'Real Estate'
    WHEN LOWER(title) LIKE '%tax%' OR LOWER(title) LIKE '%steuer%' THEN 'Tax'
    WHEN LOWER(title) LIKE '%ip%' OR LOWER(title) LIKE '%intellectual property%' OR LOWER(title) LIKE '%patent%' THEN 'IP'
    ELSE 'General'
END;