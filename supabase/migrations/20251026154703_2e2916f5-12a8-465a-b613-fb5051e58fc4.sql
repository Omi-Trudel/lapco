-- Create enum for KYC document categories
CREATE TYPE kyc_document_category AS ENUM (
  'company_information',
  'legal_compliance',
  'procurement_instructions',
  'industry_context',
  'templates_forms',
  'technology_tools',
  'historical_precedents'
);

-- Create enum for visibility levels
CREATE TYPE kyc_visibility_level AS ENUM (
  'all_firms',
  'preferred_only',
  'specific_firms'
);

-- Create kyc_documents table
CREATE TABLE kyc_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Document metadata
  category kyc_document_category NOT NULL,
  subcategory TEXT,
  title TEXT NOT NULL,
  description TEXT,
  
  -- File information
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT,
  mime_type TEXT,
  version_number INTEGER DEFAULT 1,
  
  -- Access control
  visibility_level kyc_visibility_level NOT NULL DEFAULT 'all_firms',
  specific_anbieter_ids UUID[],
  
  -- Document properties
  language TEXT DEFAULT 'DE' CHECK (language IN ('DE', 'EN', 'MULTI')),
  expiry_date TIMESTAMP WITH TIME ZONE,
  is_mandatory BOOLEAN DEFAULT FALSE,
  requires_acknowledgment BOOLEAN DEFAULT FALSE,
  tags TEXT[],
  related_document_ids UUID[],
  
  -- Audit fields
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_kyc_docs_org ON kyc_documents(organization_id);
CREATE INDEX idx_kyc_docs_category ON kyc_documents(category);
CREATE INDEX idx_kyc_docs_visibility ON kyc_documents(visibility_level);
CREATE INDEX idx_kyc_docs_tags ON kyc_documents USING GIN(tags);
CREATE INDEX idx_kyc_docs_expiry ON kyc_documents(expiry_date) WHERE expiry_date IS NOT NULL;

-- Create kyc_document_acknowledgments table
CREATE TABLE kyc_document_acknowledgments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES kyc_documents(id) ON DELETE CASCADE,
  anbieter_id UUID NOT NULL REFERENCES anbieter(id) ON DELETE CASCADE,
  external_user_id UUID REFERENCES external_users(id),
  
  -- Acknowledgment details
  acknowledged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  acknowledged_by_name TEXT,
  acknowledged_by_email TEXT,
  ip_address TEXT,
  user_agent TEXT,
  
  -- Version tracking
  document_version INTEGER NOT NULL,
  
  UNIQUE(document_id, anbieter_id, document_version)
);

CREATE INDEX idx_kyc_ack_doc ON kyc_document_acknowledgments(document_id);
CREATE INDEX idx_kyc_ack_anbieter ON kyc_document_acknowledgments(anbieter_id);

-- Create kyc_document_versions table
CREATE TABLE kyc_document_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES kyc_documents(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  change_summary TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(document_id, version_number)
);

CREATE INDEX idx_kyc_versions_doc ON kyc_document_versions(document_id);

-- RLS Policies for kyc_documents

-- Internal users can view all documents in their organization
CREATE POLICY "Organization members can view documents"
  ON kyc_documents
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = kyc_documents.organization_id
      AND ou.user_id = auth.uid()
    )
  );

-- External users can view documents visible to their anbieter
CREATE POLICY "External users can view visible documents"
  ON kyc_documents
  FOR SELECT
  USING (
    visibility_level = 'all_firms'::kyc_visibility_level
    OR (
      visibility_level = 'preferred_only'::kyc_visibility_level
      AND EXISTS (
        SELECT 1 FROM external_user_anbieter eua
        JOIN anbieter a ON a.id = eua.anbieter_id
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eu.user_id = auth.uid()
        AND a.preferred_supplier = true
      )
    )
    OR (
      visibility_level = 'specific_firms'::kyc_visibility_level
      AND EXISTS (
        SELECT 1 FROM external_user_anbieter eua
        JOIN external_users eu ON eu.id = eua.external_user_id
        WHERE eu.user_id = auth.uid()
        AND eua.anbieter_id = ANY(specific_anbieter_ids)
      )
    )
  );

-- Organization members can insert documents
CREATE POLICY "Organization members can create documents"
  ON kyc_documents
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = kyc_documents.organization_id
      AND ou.user_id = auth.uid()
    )
  );

-- Organization members can update documents
CREATE POLICY "Organization members can update documents"
  ON kyc_documents
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM organization_users ou
      WHERE ou.organization_id = kyc_documents.organization_id
      AND ou.user_id = auth.uid()
    )
  );

-- Organization admins can delete documents
CREATE POLICY "Organization admins can delete documents"
  ON kyc_documents
  FOR DELETE
  USING (
    has_org_role(auth.uid(), organization_id, 'admin'::organization_role)
  );

-- RLS Policies for kyc_document_acknowledgments

-- Organization members can view acknowledgments
CREATE POLICY "Organization members can view acknowledgments"
  ON kyc_document_acknowledgments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM kyc_documents kd
      JOIN organization_users ou ON ou.organization_id = kd.organization_id
      WHERE kd.id = kyc_document_acknowledgments.document_id
      AND ou.user_id = auth.uid()
    )
  );

-- External users can view their own acknowledgments
CREATE POLICY "External users can view their acknowledgments"
  ON kyc_document_acknowledgments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM external_users eu
      WHERE eu.id = kyc_document_acknowledgments.external_user_id
      AND eu.user_id = auth.uid()
    )
  );

-- External users can create acknowledgments
CREATE POLICY "External users can acknowledge documents"
  ON kyc_document_acknowledgments
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM external_user_anbieter eua
      JOIN external_users eu ON eu.id = eua.external_user_id
      WHERE eua.anbieter_id = kyc_document_acknowledgments.anbieter_id
      AND eu.user_id = auth.uid()
    )
  );

-- RLS Policies for kyc_document_versions

-- Same view policies as kyc_documents
CREATE POLICY "Organization members can view versions"
  ON kyc_document_versions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM kyc_documents kd
      JOIN organization_users ou ON ou.organization_id = kd.organization_id
      WHERE kd.id = kyc_document_versions.document_id
      AND ou.user_id = auth.uid()
    )
  );

-- Organization members can create versions
CREATE POLICY "Organization members can create versions"
  ON kyc_document_versions
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM kyc_documents kd
      JOIN organization_users ou ON ou.organization_id = kd.organization_id
      WHERE kd.id = kyc_document_versions.document_id
      AND ou.user_id = auth.uid()
    )
  );

-- Enable RLS
ALTER TABLE kyc_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_document_acknowledgments ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_document_versions ENABLE ROW LEVEL SECURITY;

-- Create storage bucket for KYC documents
INSERT INTO storage.buckets (id, name, public) 
VALUES ('kyc-documents', 'kyc-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for kyc-documents bucket
CREATE POLICY "Organization members can upload to kyc-documents"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'kyc-documents'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Organization members can view kyc-documents"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'kyc-documents'
    AND auth.uid() IS NOT NULL
  );

CREATE POLICY "Organization members can delete kyc-documents"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'kyc-documents'
    AND auth.uid() IS NOT NULL
  );

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_kyc_document_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER kyc_documents_updated_at
  BEFORE UPDATE ON kyc_documents
  FOR EACH ROW
  EXECUTE FUNCTION update_kyc_document_updated_at();