-- Drop the restrictive policies
DROP POLICY IF EXISTS "Mandate owners can create company templates" ON public.company_templates;
DROP POLICY IF EXISTS "Org members can insert company templates" ON public.company_templates;

-- Create a single, simple policy for MVP
CREATE POLICY "Organization members can create company templates"
ON public.company_templates
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM organization_users ou
    WHERE ou.organization_id = company_templates.organization_id
    AND ou.user_id = auth.uid()
  )
);