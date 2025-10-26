import { supabase } from '@/integrations/supabase/client';
import type {
  KYCDocument,
  KYCDocumentMetadata,
  KYCDocumentFilters,
  KYCDocumentStats,
  KYCDocumentAcknowledgment,
  KYCDocumentVersion
} from '@/types/kyc';

const BUCKET_NAME = 'kyc-documents';

export class KYCPortalService {
  // Document CRUD Operations
  
  static async uploadDocument(
    file: File,
    metadata: KYCDocumentMetadata,
    organizationId: string
  ): Promise<{ data: KYCDocument | null; error: any }> {
    try {
      // Upload file to storage
      const fileName = `${organizationId}/${metadata.category}/${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);

      // Create document record
      const { data, error } = await supabase
        .from('kyc_documents')
        .insert({
          organization_id: organizationId,
          ...metadata,
          file_name: file.name,
          file_url: publicUrl,
          file_size: file.size,
          mime_type: file.type,
          version_number: 1
        })
        .select()
        .single();

      return { data: data as KYCDocument | null, error };
    } catch (error) {
      console.error('Error uploading document:', error);
      return { data: null, error };
    }
  }

  static async getDocuments(
    organizationId: string,
    filters?: KYCDocumentFilters
  ): Promise<{ data: KYCDocument[] | null; error: any }> {
    try {
      let query = supabase
        .from('kyc_documents')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });

      if (filters?.category && filters.category.length > 0) {
        query = query.in('category', filters.category);
      }

      if (filters?.language) {
        query = query.eq('language', filters.language);
      }

      if (filters?.visibility_level) {
        query = query.eq('visibility_level', filters.visibility_level);
      }

      if (filters?.mandatory_only) {
        query = query.eq('is_mandatory', true);
      }

      if (filters?.search_query) {
        query = query.or(`title.ilike.%${filters.search_query}%,description.ilike.%${filters.search_query}%`);
      }

      const { data, error } = await query;
      return { data: data as KYCDocument[] | null, error };
    } catch (error) {
      console.error('Error fetching documents:', error);
      return { data: null, error };
    }
  }

  static async getDocumentById(documentId: string): Promise<{ data: KYCDocument | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('kyc_documents')
        .select('*')
        .eq('id', documentId)
        .single();

      return { data: data as KYCDocument | null, error };
    } catch (error) {
      console.error('Error fetching document:', error);
      return { data: null, error };
    }
  }

  static async updateDocument(
    documentId: string,
    updates: Partial<KYCDocumentMetadata>
  ): Promise<{ data: KYCDocument | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('kyc_documents')
        .update(updates)
        .eq('id', documentId)
        .select()
        .single();

      return { data: data as KYCDocument | null, error };
    } catch (error) {
      console.error('Error updating document:', error);
      return { data: null, error };
    }
  }

  static async deleteDocument(documentId: string): Promise<{ error: any }> {
    try {
      // Get document to get file URL
      const { data: doc } = await this.getDocumentById(documentId);
      
      if (doc) {
        // Extract file path from URL
        const filePath = doc.file_url.split('/').slice(-4).join('/');
        
        // Delete from storage
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([filePath]);
      }

      // Delete document record
      const { error } = await supabase
        .from('kyc_documents')
        .delete()
        .eq('id', documentId);

      return { error };
    } catch (error) {
      console.error('Error deleting document:', error);
      return { error };
    }
  }

  // Version Management

  static async createNewVersion(
    documentId: string,
    file: File,
    changeSummary: string
  ): Promise<{ data: KYCDocument | null; error: any }> {
    try {
      // Get current document
      const { data: currentDoc, error: fetchError } = await this.getDocumentById(documentId);
      if (fetchError || !currentDoc) throw fetchError;

      // Upload new version
      const fileName = `${currentDoc.organization_id}/${currentDoc.category}/v${currentDoc.version_number + 1}_${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);

      // Save old version
      const { error: versionError } = await supabase
        .from('kyc_document_versions')
        .insert({
          document_id: documentId,
          version_number: currentDoc.version_number,
          file_url: currentDoc.file_url,
          file_name: currentDoc.file_name
        });

      if (versionError) throw versionError;

      // Update document with new version
      const { data, error } = await supabase
        .from('kyc_documents')
        .update({
          file_url: publicUrl,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type,
          version_number: currentDoc.version_number + 1
        })
        .eq('id', documentId)
        .select()
        .single();

      // Record version in history
      await supabase
        .from('kyc_document_versions')
        .insert({
          document_id: documentId,
          version_number: currentDoc.version_number + 1,
          file_url: publicUrl,
          file_name: file.name,
          change_summary: changeSummary
        });

      return { data: data as KYCDocument | null, error };
    } catch (error) {
      console.error('Error creating new version:', error);
      return { data: null, error };
    }
  }

  static async getVersionHistory(documentId: string): Promise<{ data: KYCDocumentVersion[] | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('kyc_document_versions')
        .select('*')
        .eq('document_id', documentId)
        .order('version_number', { ascending: false });

      return { data, error };
    } catch (error) {
      console.error('Error fetching version history:', error);
      return { data: null, error };
    }
  }

  // Access Control

  static async getVisibleDocuments(
    organizationId: string,
    anbieterId?: string
  ): Promise<{ data: KYCDocument[] | null; error: any }> {
    try {
      // If anbieterId is provided, filter based on visibility rules
      // RLS policies will handle the filtering automatically
      const { data, error } = await supabase
        .from('kyc_documents')
        .select('*')
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false });

      return { data: data as KYCDocument[] | null, error };
    } catch (error) {
      console.error('Error fetching visible documents:', error);
      return { data: null, error };
    }
  }

  // Acknowledgments

  static async acknowledgeDocument(
    documentId: string,
    anbieterId: string,
    externalUserId: string,
    userInfo: {
      name: string;
      email: string;
      ip?: string;
      userAgent?: string;
    }
  ): Promise<{ data: KYCDocumentAcknowledgment | null; error: any }> {
    try {
      // Get document version
      const { data: doc } = await this.getDocumentById(documentId);
      if (!doc) throw new Error('Document not found');

      const { data, error } = await supabase
        .from('kyc_document_acknowledgments')
        .insert({
          document_id: documentId,
          anbieter_id: anbieterId,
          external_user_id: externalUserId,
          document_version: doc.version_number,
          acknowledged_by_name: userInfo.name,
          acknowledged_by_email: userInfo.email,
          ip_address: userInfo.ip,
          user_agent: userInfo.userAgent
        })
        .select()
        .single();

      return { data, error };
    } catch (error) {
      console.error('Error acknowledging document:', error);
      return { data: null, error };
    }
  }

  static async getAcknowledgmentStatus(
    documentId: string
  ): Promise<{ data: KYCDocumentAcknowledgment[] | null; error: any }> {
    try {
      const { data, error } = await supabase
        .from('kyc_document_acknowledgments')
        .select(`
          *,
          anbieter (
            id,
            name
          )
        `)
        .eq('document_id', documentId)
        .order('acknowledged_at', { ascending: false });

      return { data, error };
    } catch (error) {
      console.error('Error fetching acknowledgment status:', error);
      return { data: null, error };
    }
  }

  static async getMandatoryUnacknowledged(
    anbieterId: string
  ): Promise<{ data: KYCDocument[] | null; error: any }> {
    try {
      // Get all mandatory documents visible to this anbieter
      const { data: mandatoryDocs, error: docsError } = await supabase
        .from('kyc_documents')
        .select('*')
        .eq('is_mandatory', true)
        .eq('requires_acknowledgment', true);

      if (docsError) throw docsError;

      // Get already acknowledged documents
      const { data: acknowledged, error: ackError } = await supabase
        .from('kyc_document_acknowledgments')
        .select('document_id, document_version')
        .eq('anbieter_id', anbieterId);

      if (ackError) throw ackError;

      // Filter out acknowledged documents
      const acknowledgedMap = new Map(
        acknowledged?.map(a => [a.document_id, a.document_version]) || []
      );

      const unacknowledged = (mandatoryDocs as any[] || []).filter((doc: any) => {
        const ackVersion = acknowledgedMap.get(doc.id);
        return !ackVersion || ackVersion < doc.version_number;
      }) as KYCDocument[];

      return { data: unacknowledged.length > 0 ? unacknowledged : null, error: null };
    } catch (error) {
      console.error('Error fetching mandatory unacknowledged documents:', error);
      return { data: null, error };
    }
  }

  // Analytics

  static async getDocumentStats(organizationId: string): Promise<{ data: KYCDocumentStats | null; error: any }> {
    try {
      const { data: docs, error } = await supabase
        .from('kyc_documents')
        .select('*')
        .eq('organization_id', organizationId);

      if (error) throw error;

      const stats: KYCDocumentStats = {
        total_documents: docs?.length || 0,
        by_category: {
          company_information: 0,
          legal_compliance: 0,
          procurement_instructions: 0,
          industry_context: 0,
          templates_forms: 0,
          technology_tools: 0,
          historical_precedents: 0
        },
        mandatory_count: 0,
        expiring_soon_count: 0,
        pending_acknowledgments: 0
      };

      docs?.forEach(doc => {
        stats.by_category[doc.category] = (stats.by_category[doc.category] || 0) + 1;
        if (doc.is_mandatory) stats.mandatory_count++;
        
        // Check if expiring within 30 days
        if (doc.expiry_date) {
          const daysUntilExpiry = Math.floor(
            (new Date(doc.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          );
          if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
            stats.expiring_soon_count++;
          }
        }
      });

      return { data: stats, error: null };
    } catch (error) {
      console.error('Error calculating document stats:', error);
      return { data: null, error };
    }
  }

  // Download document
  static async downloadDocument(fileUrl: string, fileName: string): Promise<void> {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      throw error;
    }
  }
}
