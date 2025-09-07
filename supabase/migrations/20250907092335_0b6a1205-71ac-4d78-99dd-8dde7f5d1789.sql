-- Fix remaining functions with missing search paths

CREATE OR REPLACE FUNCTION public.generate_access_token()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public', 'extensions'
AS $function$
DECLARE
  token text;
BEGIN
  -- Generate random bytes and encode in standard base64
  token := encode(gen_random_bytes(32), 'base64');
  -- Make it URL-safe: replace '+' with '-', '/' with '_' and remove '=' padding
  token := translate(token, '+/', '-_');
  token := replace(token, '=', '');
  RETURN token;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.email)
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  -- Give first user admin role (auto-admin setup)
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin');
  END IF;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.ensure_user_has_organization()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
    default_org_id UUID;
BEGIN
    -- Check if user already has an organization
    IF NOT EXISTS (
        SELECT 1 FROM public.organization_users 
        WHERE user_id = NEW.id
    ) THEN
        -- Get or create default organization
        SELECT id INTO default_org_id 
        FROM public.organizations 
        WHERE name = 'Default Organization' 
        LIMIT 1;
        
        IF default_org_id IS NULL THEN
            INSERT INTO public.organizations (name) 
            VALUES ('Default Organization') 
            RETURNING id INTO default_org_id;
        END IF;
        
        -- Assign user to default organization
        INSERT INTO public.organization_users (user_id, organization_id, role)
        VALUES (NEW.id, default_org_id, 'user');
    END IF;
    
    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.add_creator_as_mandate_member()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
begin
  if auth.uid() is not null and NEW.owner_id is distinct from auth.uid() then
    insert into public.mandate_members (mandate_id, user_id, role)
    values (NEW.id, auth.uid(), 'viewer')
    on conflict do nothing;
  end if;
  return NEW;
end;
$function$;

CREATE OR REPLACE FUNCTION public.parse_de_number(txt text)
 RETURNS numeric
 LANGUAGE plpgsql
 SET search_path = 'public'
AS $function$
DECLARE
  s text;
BEGIN
  IF txt IS NULL THEN RETURN NULL; END IF;
  s := btrim(txt);
  IF s = '' OR lower(s) = 'null' THEN RETURN NULL; END IF;
  IF position(',' in s) > 0 THEN
    s := replace(replace(s, '.', ''), ',', '.');
  END IF;
  BEGIN
    RETURN s::numeric;
  EXCEPTION WHEN others THEN
    RETURN NULL;
  END;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_password_reset_token(user_email text, ip_addr text DEFAULT NULL::text, user_agent_str text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
  user_uuid UUID;
  reset_code TEXT;
  existing_tokens_count INTEGER;
BEGIN
  SELECT au.id INTO user_uuid FROM auth.users au WHERE au.email = user_email;
  IF user_uuid IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  SELECT COUNT(*) INTO existing_tokens_count
  FROM public.password_reset_tokens
  WHERE user_id = user_uuid AND created_at > NOW() - INTERVAL '1 hour';
  IF existing_tokens_count >= 3 THEN
    RAISE EXCEPTION 'Too many reset attempts. Please try again later.';
  END IF;

  reset_code := public.generate_reset_code();
  INSERT INTO public.password_reset_tokens (user_id, reset_code, expires_at, ip_address, user_agent)
  VALUES (user_uuid, reset_code, NOW() + INTERVAL '15 minutes', ip_addr, user_agent_str);

  RETURN reset_code;
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_reset_code()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  RETURN LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_external_submission_activity()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  NEW.last_activity_at = now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.invite_user_to_organization(_email text, _org_id uuid, _role organization_role DEFAULT 'user'::organization_role, _invited_by uuid DEFAULT auth.uid())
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

CREATE OR REPLACE FUNCTION public.set_user_id_from_auth()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  IF NEW.user_id IS NULL THEN
    NEW.user_id := auth.uid();
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$function$;