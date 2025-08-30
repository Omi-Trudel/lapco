-- Restrict updates on auctions to owners and admins only
-- 1) Drop overly-permissive policy
DROP POLICY IF EXISTS "Allow authenticated users to update auctions" ON public.auctions;

-- 2) Create strict update policy for owners and admins
CREATE POLICY "Owners or admins can update auctions"
ON public.auctions
FOR UPDATE
USING (
  created_by = auth.uid() OR has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  created_by = auth.uid() OR has_role(auth.uid(), 'admin'::app_role)
);
