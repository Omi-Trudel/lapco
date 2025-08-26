-- Allow organization members to create company templates (for copying system templates)
CREATE POLICY IF NOT EXISTS "Org members can insert company templates"
ON public.company_templates
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.organization_users ou
    WHERE ou.organization_id = company_templates.organization_id
    AND ou.user_id = auth.uid()
  )
);
