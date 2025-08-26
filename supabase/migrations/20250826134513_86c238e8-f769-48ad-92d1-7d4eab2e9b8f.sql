-- Drop the existing policy
DROP POLICY IF EXISTS "All authenticated users can view organizations" ON public.organizations;

-- Allow public access to view organizations for registration
CREATE POLICY "Allow public read access to organizations"
ON public.organizations
FOR SELECT
USING (true);