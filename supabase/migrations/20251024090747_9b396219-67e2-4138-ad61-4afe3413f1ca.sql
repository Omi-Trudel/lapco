-- Drop the restrictive INSERT policy on company_templates
DROP POLICY IF EXISTS "Organization members can create company templates" ON company_templates;

-- Create a permissive INSERT policy for MVP
CREATE POLICY "MVP: Any authenticated user can create company templates"
ON company_templates
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);