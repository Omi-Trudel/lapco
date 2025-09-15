-- Fix sync_version column type to handle timestamp values
ALTER TABLE public.mandate_work_packages 
ALTER COLUMN sync_version TYPE bigint;