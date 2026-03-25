-- Add INSERT policy for kyc-documents storage bucket
CREATE POLICY "Organization members can upload kyc-documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'kyc-documents' AND auth.uid() IS NOT NULL);

-- Add UPDATE policy for kyc-documents storage bucket (needed for overwrites)
CREATE POLICY "Organization members can update kyc-documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'kyc-documents' AND auth.uid() IS NOT NULL)
WITH CHECK (bucket_id = 'kyc-documents' AND auth.uid() IS NOT NULL);