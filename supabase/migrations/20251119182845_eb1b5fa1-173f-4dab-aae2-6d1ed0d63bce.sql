-- Marc die gleichen Rechte wie Achim geben
-- 1. User Type von inhouse zu provider ändern
UPDATE profiles 
SET user_type = 'provider'
WHERE user_id = '7616fdf9-55c9-4164-b031-b6508648f728';

-- 2. Rolle in "Default Organization" upgraden: user → admin
UPDATE organization_users 
SET role = 'admin'
WHERE user_id = '7616fdf9-55c9-4164-b031-b6508648f728'
  AND organization_id = 'fb47897b-92b3-4d55-9260-cc0ef65cfcb4';

-- 3. Marc zu "Contoso" als Admin hinzufügen
INSERT INTO organization_users (organization_id, user_id, role)
VALUES ('08a02237-519c-4d96-9095-20f10007ea0a', '7616fdf9-55c9-4164-b031-b6508648f728', 'admin')
ON CONFLICT (organization_id, user_id) DO UPDATE SET role = 'admin';

-- 4. Marc zu "lopco" als Admin hinzufügen
INSERT INTO organization_users (organization_id, user_id, role)
VALUES ('c5857388-2409-4859-8db4-a46c071e6320', '7616fdf9-55c9-4164-b031-b6508648f728', 'admin')
ON CONFLICT (organization_id, user_id) DO UPDATE SET role = 'admin';