-- 1. Personal templates: Remove org-wide SELECT (confidentiality fix)
DROP POLICY IF EXISTS "Users can view personal templates in their org" ON public.personal_templates;

-- 2. Company templates: Remove permissive UPDATE/DELETE/INSERT for non-admins
DROP POLICY IF EXISTS "Organization members can update company templates" ON public.company_templates;
DROP POLICY IF EXISTS "Organization members can delete company templates" ON public.company_templates;
DROP POLICY IF EXISTS "MVP: Any authenticated user can create company templates" ON public.company_templates;