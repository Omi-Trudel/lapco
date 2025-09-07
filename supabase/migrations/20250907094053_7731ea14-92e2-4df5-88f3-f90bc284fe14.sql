-- Add mandate member management functions

-- Function to add a mandate member
CREATE OR REPLACE FUNCTION public.add_mandate_member(_mandate_id uuid, _user_id uuid, _role mandate_member_role DEFAULT 'viewer'::mandate_member_role)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  member_id uuid;
BEGIN
  -- Check if the current user can manage this mandate
  IF NOT (
    is_owner_of_mandate(_mandate_id, auth.uid()) OR 
    is_systemadmin(auth.uid()) OR
    has_org_role(auth.uid(), (SELECT organization_id FROM mandates WHERE id = _mandate_id), 'admin'::organization_role)
  ) THEN
    RAISE EXCEPTION 'Insufficient permissions to manage mandate members';
  END IF;

  -- Insert the mandate member
  INSERT INTO public.mandate_members (mandate_id, user_id, role)
  VALUES (_mandate_id, _user_id, _role)
  ON CONFLICT (mandate_id, user_id) DO UPDATE 
  SET role = _role, created_at = now()
  RETURNING id INTO member_id;

  RETURN member_id;
END;
$$;

-- Function to remove a mandate member
CREATE OR REPLACE FUNCTION public.remove_mandate_member(_mandate_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Check if the current user can manage this mandate
  IF NOT (
    is_owner_of_mandate(_mandate_id, auth.uid()) OR 
    is_systemadmin(auth.uid()) OR
    has_org_role(auth.uid(), (SELECT organization_id FROM mandates WHERE id = _mandate_id), 'admin'::organization_role)
  ) THEN
    RAISE EXCEPTION 'Insufficient permissions to manage mandate members';
  END IF;

  -- Delete the mandate member
  DELETE FROM public.mandate_members 
  WHERE mandate_id = _mandate_id AND user_id = _user_id;

  RETURN FOUND;
END;
$$;

-- Function to get mandate members
CREATE OR REPLACE FUNCTION public.get_mandate_members(_mandate_id uuid)
RETURNS TABLE(
  member_id uuid,
  user_id uuid,
  user_name text,
  user_email text,
  role mandate_member_role,
  created_at timestamp with time zone
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    mm.id as member_id,
    mm.user_id,
    COALESCE(p.display_name, au.email) as user_name,
    au.email as user_email,
    mm.role,
    mm.created_at
  FROM public.mandate_members mm
  JOIN auth.users au ON au.id = mm.user_id
  LEFT JOIN public.profiles p ON p.user_id = mm.user_id
  WHERE mm.mandate_id = _mandate_id
  ORDER BY mm.created_at DESC;
$$;