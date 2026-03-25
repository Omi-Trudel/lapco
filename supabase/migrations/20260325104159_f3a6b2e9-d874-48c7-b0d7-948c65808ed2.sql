-- Create supplier-documents storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('supplier-documents', 'supplier-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload to supplier-documents
CREATE POLICY "Authenticated users can upload supplier-documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'supplier-documents' AND auth.uid() IS NOT NULL);

-- Allow authenticated users to read supplier-documents
CREATE POLICY "Authenticated users can read supplier-documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'supplier-documents' AND auth.uid() IS NOT NULL);

-- Allow authenticated users to delete supplier-documents
CREATE POLICY "Authenticated users can delete supplier-documents"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'supplier-documents' AND auth.uid() IS NOT NULL);