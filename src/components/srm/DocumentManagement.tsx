import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Plus, FileText, Download, Trash2, Lock, Upload, X } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { de, enGB } from 'date-fns/locale';
import type { DocumentType } from '@/types/srm';

interface DocumentManagementProps {
  anbieter_id: string;
}

const documentTypes: DocumentType[] = [
  'contract', 'insurance', 'assessment_report', 'annual_review',
  'rate_card', 'case_study', 'presentation', 'other'
];

export function DocumentManagement({ anbieter_id }: DocumentManagementProps) {
  const { t, i18n } = useTranslation(['srm', 'common']);
  const dateLocale = i18n.language === 'de' ? de : enGB;

  const [open, setOpen] = useState(false);
  const [documentType, setDocumentType] = useState<DocumentType>('other');
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isConfidential, setIsConfidential] = useState(false);
  const [tags, setTags] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrganization();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['supplier-documents', anbieter_id],
    queryFn: () => SRMService.getDocumentsByAnbieter(anbieter_id),
  });

  const uploadDocumentMutation = useMutation({
    mutationFn: async () => {
      if (!activeOrg?.org_id) throw new Error('No organization selected');
      if (!file) throw new Error('No file selected');

      // Upload file to Supabase storage
      const filePath = `${activeOrg.org_id}/${anbieter_id}/${Date.now()}_${file.name}`;
      const { error: storageError } = await supabase.storage
        .from('supplier-documents')
        .upload(filePath, file);

      if (storageError) throw storageError;

      // Get the public URL (signed URL for private bucket)
      const { data: { publicUrl } } = supabase.storage
        .from('supplier-documents')
        .getPublicUrl(filePath);

      await SRMService.uploadDocument({
        anbieter_id,
        organization_id: activeOrg.org_id,
        document_type: documentType,
        file_name: file.name,
        file_url: publicUrl,
        file_size: file.size,
        mime_type: file.type,
        description,
        expiry_date: expiryDate || undefined,
        is_confidential: isConfidential,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplier-documents', anbieter_id] });
      toast({
        title: t('srm:documentUploaded'),
        description: t('srm:documentUploadedDesc'),
      });
      setOpen(false);
      resetForm();
    },
    onError: (error) => {
      console.error('Error uploading document:', error);
      toast({
        title: t('common:error'),
        description: t('srm:documentUploadError'),
        variant: 'destructive',
      });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: (documentId: string) => SRMService.deleteDocument(documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplier-documents', anbieter_id] });
      toast({
        title: t('srm:documentDeleted'),
        description: t('srm:documentDeletedDesc'),
      });
    },
    onError: (error) => {
      console.error('Error deleting document:', error);
      toast({
        title: t('common:error'),
        description: t('srm:documentDeleteError'),
        variant: 'destructive',
      });
    },
  });

  const resetForm = () => {
    setFile(null);
    setDescription('');
    setExpiryDate('');
    setIsConfidential(false);
    setTags('');
    setDocumentType('other');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getDocumentTypeLabel = (type: DocumentType) => {
    return t(`srm:documentTypes.${type}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {t('srm:documents')}
          </CardTitle>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                {t('srm:addDocument')}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{t('srm:uploadNewDocument')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="doc-type">{t('srm:documentType')}</Label>
                  <Select value={documentType} onValueChange={(v) => setDocumentType(v as DocumentType)}>
                    <SelectTrigger id="doc-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {documentTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {getDocumentTypeLabel(type)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t('srm:file')}</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    {!file ? (
                      <>
                        <Upload className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground mb-2">
                          {t('srm:clickToSelectFile')}
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setFile(f);
                          }}
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                          className="max-w-xs mx-auto"
                        />
                      </>
                    ) : (
                      <div className="flex items-center justify-center gap-4">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium">{file.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({(file.size / 1024).toFixed(0)} KB)
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">{t('common:description')}</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t('common:description') + '...'}
                    className="min-h-[80px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry-date">{t('srm:expiryDateOptional')}</Label>
                    <Input
                      id="expiry-date"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tags">{t('srm:tagsCommaSeparated')}</Label>
                    <Input
                      id="tags"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder={t('srm:tagsPlaceholder')}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="confidential"
                    checked={isConfidential}
                    onCheckedChange={setIsConfidential}
                  />
                  <Label htmlFor="confidential" className="cursor-pointer">
                    {t('srm:confidentialDocument')}
                  </Label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    {t('common:cancel')}
                  </Button>
                  <Button 
                    onClick={() => uploadDocumentMutation.mutate()}
                    disabled={uploadDocumentMutation.isPending || !fileName || !fileUrl}
                  >
                    {uploadDocumentMutation.isPending ? t('srm:uploading') : t('srm:upload')}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>{t('srm:noDocuments')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{doc.file_name}</span>
                    <Badge variant="outline">{getDocumentTypeLabel(doc.document_type)}</Badge>
                    {doc.is_confidential && (
                      <Badge variant="secondary" className="gap-1">
                        <Lock className="h-3 w-3" />
                        {t('srm:confidential')}
                      </Badge>
                    )}
                  </div>
                  {doc.description && (
                    <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>
                      {t('srm:uploadedAgo', {
                        time: formatDistanceToNow(new Date(doc.uploaded_at), { addSuffix: true, locale: dateLocale })
                      })}
                    </span>
                    {doc.expiry_date && (
                      <span>
                        {t('srm:validUntil')}: {new Date(doc.expiry_date).toLocaleDateString(
                          i18n.language === 'de' ? 'de-DE' : 'en-GB'
                        )}
                      </span>
                    )}
                  </div>
                  {doc.tags && doc.tags.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {doc.tags.map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.open(doc.file_url, '_blank')}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteDocumentMutation.mutate(doc.id)}
                    disabled={deleteDocumentMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
