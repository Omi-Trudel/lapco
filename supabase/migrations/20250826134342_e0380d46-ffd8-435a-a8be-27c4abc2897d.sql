-- Allow all authenticated users to view organizations for registration
CREATE POLICY "All authenticated users can view organizations"
ON public.organizations
FOR SELECT
TO authenticated
USING (true);