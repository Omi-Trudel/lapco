-- Add organization tracking to anbieter_rate_cards table
ALTER TABLE public.anbieter_rate_cards 
ADD COLUMN created_by uuid REFERENCES auth.users(id),
ADD COLUMN organization_id uuid REFERENCES public.organizations(id);

-- Create index for better performance
CREATE INDEX idx_anbieter_rate_cards_org ON public.anbieter_rate_cards(organization_id, matter_type, jurisdiction);

-- Create function to check if user is organization admin
CREATE OR REPLACE FUNCTION public.is_organization_admin(_user_id uuid, _org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_users ou
    WHERE ou.user_id = _user_id
      AND ou.organization_id = _org_id
      AND ou.role = 'admin'
  ) OR is_systemadmin(_user_id);
$$;