-- Add missing columns to work_packages table
ALTER TABLE public.work_packages 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'done')),
ADD COLUMN IF NOT EXISTS deadline TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS in_scope TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS out_of_scope TEXT[] DEFAULT '{}';