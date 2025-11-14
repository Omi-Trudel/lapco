-- Drop existing delete policy if exists
DROP POLICY IF EXISTS "Users can delete invoices" ON public.invoices;

-- Create comprehensive delete policy with systemadmin override
CREATE POLICY "Invoice deletion with admin override"
  ON public.invoices
  FOR DELETE
  USING (
    -- Allow systemadmins to delete any invoice (admin override)
    is_systemadmin(auth.uid())
    OR
    -- Allow mandate owners to delete invoices for their mandates
    EXISTS (
      SELECT 1 FROM mandates m
      WHERE m.id = invoices.mandate_id
      AND is_owner_of_mandate(m.id, auth.uid())
    )
    OR
    -- Allow mandate members to delete invoices for mandates they're part of
    EXISTS (
      SELECT 1 FROM mandates m
      WHERE m.id = invoices.mandate_id
      AND is_member_of_mandate(m.id, auth.uid())
    )
  );