-- Rename experience_count column to mandate_count in anbieter table
ALTER TABLE public.anbieter 
RENAME COLUMN experience_count TO mandate_count;