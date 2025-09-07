-- Add confidential column to mandates table
ALTER TABLE public.mandates ADD COLUMN confidential boolean NOT NULL DEFAULT false;

-- Update SELECT policy to respect confidentiality
DROP POLICY IF EXISTS "Organization members can view mandates" ON public.mandates;

CREATE POLICY "Users can view mandates based on confidentiality and permissions" 
ON public.mandates 
FOR SELECT 
USING (
  is_systemadmin(auth.uid()) OR 
  auth.uid() = owner_id OR 
  is_member_of_mandate(id, auth.uid()) OR 
  (
    organization_id IS NOT NULL AND 
    confidential = false AND 
    EXISTS (
      SELECT 1 FROM organization_users ou 
      WHERE ou.organization_id = mandates.organization_id 
      AND ou.user_id = auth.uid()
    )
  )
);

-- Update DELETE policy to only allow owners and system admins
DROP POLICY IF EXISTS "Owners can delete their mandates" ON public.mandates;

CREATE POLICY "Owners and system admins can delete mandates" 
ON public.mandates 
FOR DELETE 
USING (
  auth.uid() = owner_id OR 
  is_systemadmin(auth.uid())
);