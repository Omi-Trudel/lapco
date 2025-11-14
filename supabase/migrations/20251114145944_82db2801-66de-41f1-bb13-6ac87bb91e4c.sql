-- Add RLS policies for timesheet_line_items_history table
-- This fixes the issue where invoice version history archival was silently failing

-- INSERT Policy: Allow users to archive line items for their mandates
CREATE POLICY "Users can archive line items for their mandates"
ON timesheet_line_items_history
FOR INSERT
TO authenticated
WITH CHECK (
  -- System admins can insert anything
  is_systemadmin(auth.uid())
  OR
  -- Users can insert history for invoices in their mandates
  EXISTS (
    SELECT 1 
    FROM invoices i
    JOIN mandates m ON m.id = i.mandate_id
    WHERE i.id = timesheet_line_items_history.invoice_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
  OR
  -- External users can insert history for their anbieter's invoices
  EXISTS (
    SELECT 1
    FROM invoices i
    JOIN external_user_anbieter eua ON eua.anbieter_id = i.anbieter_id
    JOIN external_users eu ON eu.id = eua.external_user_id
    WHERE i.id = timesheet_line_items_history.invoice_id
    AND eu.user_id = auth.uid()
  )
);

-- UPDATE Policy: Allow users to update history for their mandates
CREATE POLICY "Users can update history for their mandates"
ON timesheet_line_items_history
FOR UPDATE
TO authenticated
USING (
  is_systemadmin(auth.uid())
  OR
  EXISTS (
    SELECT 1 
    FROM invoices i
    JOIN mandates m ON m.id = i.mandate_id
    WHERE i.id = timesheet_line_items_history.invoice_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
);

-- DELETE Policy: Allow users to delete history for their mandates
CREATE POLICY "Users can delete history for their mandates"
ON timesheet_line_items_history
FOR DELETE
TO authenticated
USING (
  is_systemadmin(auth.uid())
  OR
  EXISTS (
    SELECT 1 
    FROM invoices i
    JOIN mandates m ON m.id = i.mandate_id
    WHERE i.id = timesheet_line_items_history.invoice_id
    AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
  )
);

-- Ensure @legal-operations.com users have system admin privileges
-- Create function to check if user is from legal-operations.com domain
CREATE OR REPLACE FUNCTION public.is_legal_ops_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users
    WHERE id = auth.uid()
    AND email LIKE '%@legal-operations.com'
  )
$$;

-- Update is_systemadmin function to include legal-operations.com users
CREATE OR REPLACE FUNCTION public.is_systemadmin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = _user_id
    AND (
      -- Check user_roles table for explicit admin
      EXISTS (
        SELECT 1
        FROM public.user_roles ur
        WHERE ur.user_id = _user_id
        AND ur.role = 'admin'::app_role
      )
      OR
      -- Check if user is from legal-operations.com domain
      u.email LIKE '%@legal-operations.com'
    )
  )
$$;

COMMENT ON FUNCTION public.is_legal_ops_admin() IS 'Returns true if the current user is from @legal-operations.com domain';
COMMENT ON FUNCTION public.is_systemadmin(_user_id uuid) IS 'Returns true if user is system admin or from @legal-operations.com domain';