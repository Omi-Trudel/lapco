-- ============================================
-- FIX: Organizations RLS Policy Bug
-- ============================================
-- Problem: The policy "Users can view their organizations" has a bug where
-- it compares ou.organization_id = ou.id (same table columns) instead of
-- ou.organization_id = organizations.id (joining with parent table)

-- 1. Drop all existing SELECT policies on organizations
DROP POLICY IF EXISTS "Users can view their organizations" ON organizations;
DROP POLICY IF EXISTS "Allow public read access to organizations" ON organizations;
DROP POLICY IF EXISTS "Authenticated users can view organizations" ON organizations;

-- 2. Create single correct policy for authenticated users
CREATE POLICY "Users can view their member organizations"
ON organizations FOR SELECT TO authenticated
USING (
  is_systemadmin(auth.uid()) 
  OR EXISTS (
    SELECT 1 FROM organization_users ou
    WHERE ou.organization_id = organizations.id
    AND ou.user_id = auth.uid()
  )
);