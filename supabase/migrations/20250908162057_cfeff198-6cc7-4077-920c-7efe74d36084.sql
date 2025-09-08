-- Add questions field to work_packages table
ALTER TABLE public.work_packages ADD COLUMN questions text[] DEFAULT '{}';

-- Add question_answers field to external_work_package_submissions table  
ALTER TABLE public.external_work_package_submissions ADD COLUMN question_answers jsonb DEFAULT '{}';