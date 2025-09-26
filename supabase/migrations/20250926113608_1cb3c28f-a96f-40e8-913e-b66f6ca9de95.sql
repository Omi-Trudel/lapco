-- Add permissive DELETE policy for mandates to allow all authenticated users to delete for POC
CREATE POLICY "POC: All authenticated users can delete mandates" 
ON public.mandates 
FOR DELETE 
USING (auth.uid() IS NOT NULL);