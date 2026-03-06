/**
 * QuestionDocumentUpload Component
 * Handles file upload/download per question for bidders and read-only view for buyers.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Trash2, Download, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface UploadedFile {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string | null;
  created_at: string;
}

interface QuestionDocumentUploadProps {
  questionId: string;
  workPackageId: string;
  rfpInvitationId: string;
  mode: 'answer' | 'view';
  disabled?: boolean;
}

export function QuestionDocumentUpload({
  questionId,
  workPackageId,
  rfpInvitationId,
  mode,
  disabled = false,
}: QuestionDocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchFiles = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('question_document_uploads')
        .select('*')
        .eq('rfp_invitation_id', rfpInvitationId)
        .eq('work_package_id', workPackageId)
        .eq('question_id', questionId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFiles((data as UploadedFile[]) || []);
    } catch (err) {
      console.error('[QuestionDocumentUpload] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [rfpInvitationId, workPackageId, questionId]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Datei zu groß. Maximale Dateigröße: 10 MB.');
      return;
    }

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const filePath = `${user.id}/${rfpInvitationId}/${workPackageId}/${questionId}/${Date.now()}_${file.name}`;

      const { error: storageError } = await supabase.storage
        .from('question-documents')
        .upload(filePath, file);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from('question_document_uploads')
        .insert({
          rfp_invitation_id: rfpInvitationId,
          work_package_id: workPackageId,
          question_id: questionId,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          mime_type: file.type || null,
          uploaded_by: user.id,
        });

      if (dbError) throw dbError;

      toast.success('Dokument hochgeladen');
      await fetchFiles();
    } catch (err: any) {
      console.error('[QuestionDocumentUpload] upload error:', err);
      toast.error('Upload fehlgeschlagen: ' + (err.message || 'Unbekannter Fehler'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (file: UploadedFile) => {
    try {
      const { error: storageError } = await supabase.storage
        .from('question-documents')
        .remove([file.file_path]);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from('question_document_uploads')
        .delete()
        .eq('id', file.id);

      if (dbError) throw dbError;

      toast.success('Dokument gelöscht');
      setFiles(prev => prev.filter(f => f.id !== file.id));
    } catch (err: any) {
      console.error('[QuestionDocumentUpload] delete error:', err);
      toast.error('Löschen fehlgeschlagen');
    }
  };

  const handleDownload = async (file: UploadedFile) => {
    try {
      const { data, error } = await supabase.storage
        .from('question-documents')
        .createSignedUrl(file.file_path, 300);

      if (error) throw error;
      window.open(data.signedUrl, '_blank');
    } catch (err: any) {
      console.error('[QuestionDocumentUpload] download error:', err);
      toast.error('Download fehlgeschlagen');
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground text-xs py-1">
        <Loader2 className="h-3 w-3 animate-spin" />
        <span>Dokumente laden...</span>
      </div>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      <Label className="text-xs text-muted-foreground flex items-center gap-1">
        <Upload className="h-3 w-3" />
        Dokument-Upload (max. 10 MB)
      </Label>

      {/* Uploaded files list */}
      {files.length > 0 && (
        <div className="space-y-1">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-2 p-2 rounded-md bg-muted/50 text-sm"
            >
              <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="truncate flex-1">{file.file_name}</span>
              <span className="text-xs text-muted-foreground shrink-0">
                {formatSize(file.file_size)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => handleDownload(file)}
                title="Herunterladen"
              >
                <Download className="h-3 w-3" />
              </Button>
              {mode === 'answer' && !disabled && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-destructive"
                  onClick={() => handleDelete(file)}
                  title="Löschen"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload input (answer mode only) */}
      {mode === 'answer' && !disabled && (
        <div className="relative">
          <input
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
          />
          <div className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-muted-foreground/25 rounded-md text-sm text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Wird hochgeladen...</span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                <span>Datei auswählen oder hierher ziehen</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Empty state for view mode */}
      {mode === 'view' && files.length === 0 && (
        <p className="text-xs text-muted-foreground italic">Kein Dokument hochgeladen</p>
      )}
    </div>
  );
}
