-- Drop the restrictive RFP viewing policy
DROP POLICY IF EXISTS "Users can view their own RFPs" ON rfps;

-- Create new organization-aware policy for viewing RFPs
CREATE POLICY "Users can view RFPs in their organization"
ON rfps FOR SELECT
USING (
  auth.uid() = user_id  -- RFP creator can always view
  OR
  EXISTS (  -- Or user is in the same organization as the mandate
    SELECT 1 FROM mandates m
    INNER JOIN organization_users ou ON ou.organization_id = m.organization_id
    WHERE m.id = rfps.mandate_id
    AND ou.user_id = auth.uid()
  )
);