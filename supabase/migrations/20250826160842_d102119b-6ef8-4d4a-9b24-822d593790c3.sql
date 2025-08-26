-- Add policy to allow organization members to delete company templates
CREATE POLICY "Organization members can delete company templates" 
ON public.company_templates 
FOR DELETE 
USING (
  is_systemadmin(auth.uid()) OR 
  EXISTS (
    SELECT 1 
    FROM organization_users ou 
    WHERE ou.organization_id = company_templates.organization_id 
      AND ou.user_id = auth.uid()
  )
);