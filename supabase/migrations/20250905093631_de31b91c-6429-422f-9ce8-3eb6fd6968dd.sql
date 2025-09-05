-- Allow org admins to create mandates on behalf of others in their organization
-- This fixes RLS violations when selecting a different owner in the UI

-- Create a policy permitting organization admins (or systemadmins via has_org_role) 
-- to insert mandates for their organization regardless of owner_id
CREATE POLICY "Org admins can create mandates in their org"
ON public.mandates
FOR INSERT
WITH CHECK (
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);
