-- Allow organization admins to delete mandates in their organization
CREATE POLICY "Org admins can delete mandates in their org"
ON public.mandates
FOR DELETE
USING (
  has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
);
