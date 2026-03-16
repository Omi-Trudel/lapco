-- Rename "Buy-side Customer" to "DH"
UPDATE public.organizations SET name = 'DH' WHERE id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

-- Add at@legal-operations.com as admin to DH organization
INSERT INTO public.organization_users (user_id, organization_id, role)
VALUES ('7255ff76-b46c-48a1-9fa5-1a7f0125904a', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'admin')
ON CONFLICT (user_id, organization_id) DO UPDATE SET role = 'admin';