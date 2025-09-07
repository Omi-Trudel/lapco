-- Fix function search path issues by setting security definer functions to have stable search paths

-- Update existing functions to have proper search paths
CREATE OR REPLACE FUNCTION public.is_systemadmin(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_users ou
    WHERE ou.user_id = _user_id
      AND ou.role = 'systemadmin'
  );
$function$;

CREATE OR REPLACE FUNCTION public.has_org_role(_user_id uuid, _org_id uuid, _role organization_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_users ou
    WHERE ou.user_id = _user_id
      AND ou.organization_id = _org_id
      AND ou.role = _role
  ) OR is_systemadmin(_user_id);
$function$;

CREATE OR REPLACE FUNCTION public.can_create_mandate_for(_delegate uuid, _owner uuid, _org uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  select
    (_delegate = _owner)
    or has_org_role(_delegate, _org, 'admin')
    or exists (
      select 1 from public.user_delegations d
      where d.principal_user_id = _owner
        and d.delegate_user_id = _delegate
        and d.organization_id = _org
    );
$function$;

CREATE OR REPLACE FUNCTION public.get_anbieter_for_auction(_auction_id uuid)
 RETURNS TABLE(id uuid, name character varying, logo_url text, description text, size_desc character varying, specialties jsonb, afa_rate numeric, experience_count integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT DISTINCT a.id, a.name, a.logo_url, a.description, a.size_desc, a.specialties, a.afa_rate, a.experience_count
  FROM anbieter a
  JOIN bidders b ON b.anbieter_id = a.id
  WHERE b.auction_id = _auction_id;
$function$;

CREATE OR REPLACE FUNCTION public.get_user_organizations(_user_id uuid DEFAULT auth.uid())
 RETURNS TABLE(org_id uuid, org_name text, user_role organization_role)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT o.id, o.name, ou.role
  FROM public.organizations o
  JOIN public.organization_users ou ON ou.organization_id = o.id
  WHERE ou.user_id = COALESCE(_user_id, auth.uid());
$function$;

CREATE OR REPLACE FUNCTION public.get_organization_users(_org_id uuid)
 RETURNS TABLE(user_id uuid, email text, display_name text, user_type text, org_role organization_role, created_at timestamp with time zone, last_sign_in_at timestamp with time zone, is_active boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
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

CREATE OR REPLACE FUNCTION public.can_manage_organization(_user_id uuid, _org_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT (
    is_systemadmin(_user_id) OR 
    has_org_role(_user_id, _org_id, 'admin'::organization_role)
  );
$function$;

CREATE OR REPLACE FUNCTION public.get_mandate_id_for_work_package(_wp_id uuid)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT p.mandate_id
  FROM public.work_packages wp
  JOIN public.phases p ON p.id = wp.phase_id
  WHERE wp.id = _wp_id;
$function$;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = _role
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_owner_of_mandate(_mandate_id uuid, _user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.mandates m WHERE m.id = _mandate_id AND m.owner_id = _user_id
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_member_of_mandate(_mandate_id uuid, _user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.mandate_members mm WHERE mm.mandate_id = _mandate_id AND mm.user_id = _user_id
  );
$function$;

CREATE OR REPLACE FUNCTION public.get_mandate_id_for_phase(_phase_id uuid)
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT p.mandate_id FROM public.phases p WHERE p.id = _phase_id;
$function$;