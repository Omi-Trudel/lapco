-- Enable org admins to update mandates in their organization
-- This allows mandate assignment and status updates by org admins

CREATE POLICY "Org admins can update mandates in their org"
ON public.mandates
FOR UPDATE
TO authenticated
USING (
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
)
WITH CHECK (
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);

-- Add helpful comment
COMMENT ON POLICY "Org admins can update mandates in their org" ON public.mandates IS 
'Allows organization administrators to update mandates within their organization, including status changes and mandate assignments';