-- Grant at@legal-operations.com master admin privileges
-- First, check if the user exists and create admin role if needed

-- Add systemadmin role to user_roles for at@legal-operations.com
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users 
WHERE email = 'at@legal-operations.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Also add them to the default organization as admin
INSERT INTO public.organization_users (user_id, organization_id, role)
SELECT u.id, o.id, 'admin'::organization_role
FROM auth.users u
CROSS JOIN public.organizations o
WHERE u.email = 'at@legal-operations.com'
AND o.name = 'Default Organization'
ON CONFLICT (user_id, organization_id) DO UPDATE SET role = 'admin'::organization_role;

-- Create external user profile for them to access external counsel areas
INSERT INTO public.external_users (user_id, email, name)
SELECT id, email, COALESCE(raw_user_meta_data ->> 'full_name', email)
FROM auth.users 
WHERE email = 'at@legal-operations.com'
ON CONFLICT (user_id) DO NOTHING;

-- Link them to all anbieter for external access
INSERT INTO public.external_user_anbieter (external_user_id, anbieter_id)
SELECT eu.id, a.id
FROM public.external_users eu
CROSS JOIN public.anbieter a
WHERE eu.email = 'at@legal-operations.com'
ON CONFLICT (external_user_id, anbieter_id) DO NOTHING;