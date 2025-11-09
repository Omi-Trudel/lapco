-- Add INSERT policy for mandate members to create work packages
CREATE POLICY "Mandate members can create work packages"
ON public.mandate_work_packages
FOR INSERT
WITH CHECK (
  is_member_of_mandate(mandate_id, auth.uid())
);

-- Add UPDATE policy for mandate members to edit work packages
CREATE POLICY "Mandate members can update work packages"
ON public.mandate_work_packages
FOR UPDATE
USING (
  is_member_of_mandate(mandate_id, auth.uid())
);

-- Add DELETE policy for mandate members to delete work packages
CREATE POLICY "Mandate members can delete work packages"
ON public.mandate_work_packages
FOR DELETE
USING (
  is_member_of_mandate(mandate_id, auth.uid())
);

-- Also add policy for organization members to manage work packages in their org
CREATE POLICY "Organization members can manage work packages"
ON public.mandate_work_packages
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM mandates m
    JOIN organization_users ou ON ou.organization_id = m.organization_id
    WHERE m.id = mandate_work_packages.mandate_id
      AND ou.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM mandates m
    JOIN organization_users ou ON ou.organization_id = m.organization_id
    WHERE m.id = mandate_work_packages.mandate_id
      AND ou.user_id = auth.uid()
  )
);