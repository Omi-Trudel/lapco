-- Allow mandate owners to create company templates for their organization
CREATE POLICY "Mandate owners can create company templates"
ON public.company_templates
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.mandates m
    WHERE m.organization_id = company_templates.organization_id
      AND m.owner_id = auth.uid()
  )
);
