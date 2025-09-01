-- Allow organization members to update company templates in their organization
CREATE POLICY "Organization members can update company templates" 
ON company_templates 
FOR UPDATE 
USING (
  is_systemadmin(auth.uid()) OR 
  (EXISTS (
    SELECT 1
    FROM organization_users ou
    WHERE ou.organization_id = company_templates.organization_id 
    AND ou.user_id = auth.uid()
  ))
)
WITH CHECK (
  is_systemadmin(auth.uid()) OR 
  (EXISTS (
    SELECT 1
    FROM organization_users ou
    WHERE ou.organization_id = company_templates.organization_id 
    AND ou.user_id = auth.uid()
  ))
);