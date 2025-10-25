-- Grant systemadmin role to at@legal-operations.com
INSERT INTO public.user_roles (user_id, role) 
VALUES ('7255ff76-b46c-48a1-9fa5-1a7f0125904a', 'systemadmin')
ON CONFLICT (user_id, role) DO NOTHING;