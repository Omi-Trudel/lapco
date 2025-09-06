
-- 1) Ensure global app admin role for your user (idempotent)
INSERT INTO public.user_roles (user_id, role)
SELECT '7255ff76-b46c-48a1-9fa5-1a7f0125904a'::uuid, 'admin'::app_role
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles
  WHERE user_id = '7255ff76-b46c-48a1-9fa5-1a7f0125904a'::uuid
    AND role = 'admin'::app_role
);

-- 2) Associate your user as admin with every organization (idempotent)
INSERT INTO public.organization_users (user_id, organization_id, role)
SELECT
  '7255ff76-b46c-48a1-9fa5-1a7f0125904a'::uuid AS user_id,
  o.id AS organization_id,
  'admin'::organization_role AS role
FROM public.organizations o
WHERE NOT EXISTS (
  SELECT 1
  FROM public.organization_users ou
  WHERE ou.user_id = '7255ff76-b46c-48a1-9fa5-1a7f0125904a'::uuid
    AND ou.organization_id = o.id
);

-- 3) Elevate you to systemadmin by updating your Default Organization membership
UPDATE public.organization_users ou
SET role = 'systemadmin'::organization_role
FROM public.organizations o
WHERE ou.organization_id = o.id
  AND o.name = 'Default Organization'
  AND ou.user_id = '7255ff76-b46c-48a1-9fa5-1a7f0125904a'::uuid;

-- 4) Allow systemadmins to create mandates in any organization (in addition to org-admins)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies p
    WHERE p.schemaname = 'public'
      AND p.tablename = 'mandates'
      AND p.policyname = 'Systemadmins can create mandates in any org'
  ) THEN
    EXECUTE $POLICY$
      CREATE POLICY "Systemadmins can create mandates in any org"
      ON public.mandates
      FOR INSERT
      TO authenticated
      WITH CHECK (is_systemadmin(auth.uid()));
    $POLICY$;
  END IF;
END
$$;

-- 5) Make get_user_organizations callable without parameter (default to auth.uid())
CREATE OR REPLACE FUNCTION public.get_user_organizations(_user_id uuid DEFAULT auth.uid())
RETURNS TABLE(org_id uuid, org_name text, user_role organization_role)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT o.id, o.name, ou.role
  FROM public.organizations o
  JOIN public.organization_users ou ON ou.organization_id = o.id
  WHERE ou.user_id = COALESCE(_user_id, auth.uid());
$function$;
