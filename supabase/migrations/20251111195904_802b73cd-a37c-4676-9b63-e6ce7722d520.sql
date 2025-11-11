-- Update is_systemadmin function to grant superuser rights to all Default Organization members
CREATE OR REPLACE FUNCTION public.is_systemadmin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Check if user has explicit systemadmin role
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_users ou
    WHERE ou.user_id = _user_id
      AND ou.role = 'systemadmin'
  ) 
  -- OR is a member of Default Organization (with any role)
  OR EXISTS (
    SELECT 1
    FROM public.organization_users ou
    JOIN public.organizations o ON o.id = ou.organization_id
    WHERE ou.user_id = _user_id
      AND o.name = 'Default Organization'
  );
$$;

-- Add comment explaining the policy
COMMENT ON FUNCTION public.is_systemadmin IS 
  'Returns true if user has systemadmin role OR is a member of Default Organization. All Default Organization members have full system access.';

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "External users can create invoices" ON public.invoices;
DROP POLICY IF EXISTS "Systemadmins and mandate owners can create invoices" ON public.invoices;
DROP POLICY IF EXISTS "Mandate owners and members can create invoices" ON public.invoices;

-- Allow systemadmins, external users, and mandate owners/members to create invoices
CREATE POLICY "Users can create invoices for their context"
  ON public.invoices FOR INSERT
  WITH CHECK (
    is_systemadmin(auth.uid()) OR
    -- External users can create invoices
    EXISTS (
      SELECT 1
      FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = invoices.anbieter_id 
        AND eu.user_id = auth.uid()
    ) OR
    -- Mandate owners and members can create invoices
    EXISTS (
      SELECT 1 FROM public.mandates m
      WHERE m.id = invoices.mandate_id
      AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );

-- Drop existing line items policies if they exist
DROP POLICY IF EXISTS "Systemadmins and mandate owners can create invoice line items" ON public.invoice_line_items;
DROP POLICY IF EXISTS "Mandate owners and members can create invoice line items" ON public.invoice_line_items;

-- Allow systemadmins and mandate owners/members to create invoice line items
CREATE POLICY "Users can create invoice line items for their context"
  ON public.invoice_line_items FOR INSERT
  WITH CHECK (
    is_systemadmin(auth.uid()) OR
    -- External users can create line items for their invoices
    EXISTS (
      SELECT 1 
      FROM public.invoices inv
      JOIN external_user_anbieter eua ON eua.anbieter_id = inv.anbieter_id
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE inv.id = invoice_line_items.invoice_id
        AND eu.user_id = auth.uid()
    ) OR
    -- Mandate owners and members can create line items
    EXISTS (
      SELECT 1 FROM public.invoices inv
      JOIN public.mandates m ON m.id = inv.mandate_id
      WHERE inv.id = invoice_line_items.invoice_id
      AND (m.owner_id = auth.uid() OR is_member_of_mandate(m.id, auth.uid()))
    )
  );