
-- Add organization_id to anbieter table
ALTER TABLE public.anbieter
  ADD COLUMN organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL;

-- Create index for performance
CREATE INDEX idx_anbieter_organization_id ON public.anbieter(organization_id);

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Authenticated users can view anbieter" ON public.anbieter;
DROP POLICY IF EXISTS "Admins can insert anbieter" ON public.anbieter;
DROP POLICY IF EXISTS "Admins can update anbieter" ON public.anbieter;
DROP POLICY IF EXISTS "Admins can delete anbieter" ON public.anbieter;

-- New SELECT policy: legacy providers (NULL org) visible to all authenticated users,
-- org-scoped providers visible only to members of that org
CREATE POLICY "Users can view anbieter in their org or legacy"
  ON public.anbieter FOR SELECT
  TO authenticated
  USING (
    organization_id IS NULL
    OR organization_id IN (
      SELECT ou.organization_id FROM public.organization_users ou WHERE ou.user_id = auth.uid()
    )
  );

-- New INSERT policy: must set organization_id to an org the user belongs to, and user must be admin
CREATE POLICY "Org admins can insert anbieter"
  ON public.anbieter FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IS NOT NULL
    AND is_organization_admin(auth.uid(), organization_id)
  );

-- New UPDATE policy: can update legacy (NULL org) if admin role, or org-scoped if org admin
CREATE POLICY "Org admins can update anbieter"
  ON public.anbieter FOR UPDATE
  TO authenticated
  USING (
    (organization_id IS NULL AND has_role(auth.uid(), 'admin'::app_role))
    OR (organization_id IS NOT NULL AND is_organization_admin(auth.uid(), organization_id))
  )
  WITH CHECK (
    (organization_id IS NULL AND has_role(auth.uid(), 'admin'::app_role))
    OR (organization_id IS NOT NULL AND is_organization_admin(auth.uid(), organization_id))
  );

-- New DELETE policy: same logic as update
CREATE POLICY "Org admins can delete anbieter"
  ON public.anbieter FOR DELETE
  TO authenticated
  USING (
    (organization_id IS NULL AND has_role(auth.uid(), 'admin'::app_role))
    OR (organization_id IS NOT NULL AND is_organization_admin(auth.uid(), organization_id))
  );
