-- Organization-isolated User Management System

-- 1) Create function to get organization users (with profile data)
CREATE OR REPLACE FUNCTION public.get_organization_users(_org_id uuid)
RETURNS TABLE(
  user_id uuid,
  email text,
  display_name text,
  user_type text,
  org_role organization_role,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  is_active boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT 
    ou.user_id,
    au.email,
    COALESCE(p.display_name, au.email) as display_name,
    p.user_type,
    ou.role as org_role,
    ou.created_at,
    au.last_sign_in_at,
    CASE WHEN au.email_confirmed_at IS NOT NULL THEN true ELSE false END as is_active
  FROM public.organization_users ou
  JOIN auth.users au ON au.id = ou.user_id
  LEFT JOIN public.profiles p ON p.user_id = ou.user_id
  WHERE ou.organization_id = _org_id
  ORDER BY ou.created_at DESC;
$function$;

-- 2) Create function to check if user can manage organization
CREATE OR REPLACE FUNCTION public.can_manage_organization(_user_id uuid, _org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT (
    is_systemadmin(_user_id) OR 
    has_org_role(_user_id, _org_id, 'admin'::organization_role)
  );
$function$;

-- 3) Create function to invite user to organization
CREATE OR REPLACE FUNCTION public.invite_user_to_organization(
  _email text,
  _org_id uuid,
  _role organization_role DEFAULT 'user'::organization_role,
  _invited_by uuid DEFAULT auth.uid()
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  existing_user_id uuid;
  new_invitation_id uuid;
BEGIN
  -- Check if inviter can manage this organization
  IF NOT can_manage_organization(_invited_by, _org_id) THEN
    RAISE EXCEPTION 'Insufficient permissions to invite users to this organization';
  END IF;

  -- Check if user already exists
  SELECT id INTO existing_user_id FROM auth.users WHERE email = _email;
  
  -- If user exists, check if already in organization
  IF existing_user_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM public.organization_users 
      WHERE user_id = existing_user_id AND organization_id = _org_id
    ) THEN
      RAISE EXCEPTION 'User is already a member of this organization';
    END IF;
    
    -- Add existing user to organization
    INSERT INTO public.organization_users (user_id, organization_id, role)
    VALUES (existing_user_id, _org_id, _role);
    
    RETURN existing_user_id;
  END IF;

  -- Create organization invitation record (for future implementation)
  INSERT INTO public.audit_events (action, payload, user_id)
  VALUES (
    'user_invited_to_organization',
    jsonb_build_object(
      'email', _email,
      'organization_id', _org_id,
      'role', _role,
      'invited_by', _invited_by
    ),
    _invited_by
  );

  RETURN null; -- Will return invitation ID when invitation system is implemented
END;
$function$;

-- 4) Create RLS policy for organization users management
CREATE POLICY "Org admins can view organization users"
ON public.organization_users
FOR SELECT
TO authenticated
USING (
  can_manage_organization(auth.uid(), organization_id) OR
  user_id = auth.uid()
);

-- 5) Create RLS policy for organization users modification
CREATE POLICY "Org admins can manage organization users"
ON public.organization_users
FOR ALL
TO authenticated
USING (can_manage_organization(auth.uid(), organization_id))
WITH CHECK (can_manage_organization(auth.uid(), organization_id));

-- 6) Create audit function for user management actions
CREATE OR REPLACE FUNCTION public.log_user_management_action()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.audit_events (action, payload, user_id)
  VALUES (
    CASE 
      WHEN TG_OP = 'INSERT' THEN 'user_added_to_organization'
      WHEN TG_OP = 'UPDATE' THEN 'user_role_updated'
      WHEN TG_OP = 'DELETE' THEN 'user_removed_from_organization'
    END,
    jsonb_build_object(
      'organization_id', COALESCE(NEW.organization_id, OLD.organization_id),
      'target_user_id', COALESCE(NEW.user_id, OLD.user_id),
      'old_role', CASE WHEN TG_OP = 'UPDATE' THEN OLD.role END,
      'new_role', CASE WHEN TG_OP != 'DELETE' THEN NEW.role END
    ),
    auth.uid()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$function$;

-- 7) Create trigger for user management audit logging
DROP TRIGGER IF EXISTS organization_users_audit_trigger ON public.organization_users;
CREATE TRIGGER organization_users_audit_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.organization_users
  FOR EACH ROW
  EXECUTE FUNCTION public.log_user_management_action();