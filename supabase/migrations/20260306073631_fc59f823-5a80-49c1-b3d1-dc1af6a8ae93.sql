
-- 1. Create storage bucket for question documents (10MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('question-documents', 'question-documents', false, 10485760)
ON CONFLICT (id) DO NOTHING;

-- 2. Create question_document_uploads table
CREATE TABLE IF NOT EXISTS public.question_document_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rfp_invitation_id UUID NOT NULL REFERENCES public.rfp_invitations(id) ON DELETE CASCADE,
  work_package_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type TEXT,
  uploaded_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_question_doc_uploads_lookup 
  ON public.question_document_uploads (rfp_invitation_id, work_package_id, question_id);

-- 4. Enable RLS
ALTER TABLE public.question_document_uploads ENABLE ROW LEVEL SECURITY;

-- 5. RLS: Bidders can manage their own uploads
CREATE POLICY "Users can manage own question document uploads"
  ON public.question_document_uploads
  FOR ALL
  TO authenticated
  USING (uploaded_by = auth.uid())
  WITH CHECK (uploaded_by = auth.uid());

-- 6. RLS: Buyers can read uploads for their RFPs
CREATE POLICY "RFP owners can view question document uploads"
  ON public.question_document_uploads
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.rfp_invitations ri
      JOIN public.rfps r ON r.id = ri.rfp_id
      WHERE ri.id = question_document_uploads.rfp_invitation_id
        AND r.user_id = auth.uid()
    )
  );

-- 7. Storage RLS: Authenticated users can upload to question-documents bucket
CREATE POLICY "Authenticated users can upload question documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'question-documents');

-- 8. Storage RLS: Users can read their own uploads
CREATE POLICY "Users can read own question documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'question-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 9. Storage RLS: Users can delete their own uploads
CREATE POLICY "Users can delete own question documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'question-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

-- 10. Storage RLS: RFP owners can read all question documents in their RFPs
CREATE POLICY "RFP owners can read question documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'question-documents'
    AND EXISTS (
      SELECT 1 FROM public.question_document_uploads qdu
      JOIN public.rfp_invitations ri ON ri.id = qdu.rfp_invitation_id
      JOIN public.rfps r ON r.id = ri.rfp_id
      WHERE r.user_id = auth.uid()
        AND qdu.file_path = name
    )
  );
