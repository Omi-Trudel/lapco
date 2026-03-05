
-- Remove FK reference so we can delete the system template
UPDATE public.company_templates 
SET source_system_template_id = NULL 
WHERE source_system_template_id = '2a6a8074-32fb-4509-8a45-020d909b1d51';

-- Now delete from system_templates
DELETE FROM public.system_templates WHERE id = '2a6a8074-32fb-4509-8a45-020d909b1d51';
