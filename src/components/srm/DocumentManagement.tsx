import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { Plus, FileText, Download, Trash2, Lock } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import type { DocumentType } from '@/types/srm';

interface DocumentManagementProps {
  anbieter_id: string;
}

const documentTypeLabels: Record<DocumentType, string> = {
  contract: 'Vertrag',
  insurance: 'Versicherung',
  assessment_report: 'Bewertungsbericht',
  annual_review: 'Jahresbericht',
  rate_card: 'Honorarübersicht',
  case_study: 'Fallstudie',
  presentation: 'Präsentation',
  other: 'Sonstiges'
};

export function DocumentManagement({ anbieter_id }: DocumentManagementProps) {
  const [open, setOpen] = useState(false);
  const [documentType, setDocumentType] = useState<DocumentType>('other');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [description, setDescription] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isConfidential, setIsConfidential] = useState(false);
  const [tags, setTags] = useState('');
  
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
      
      await SRMService.uploadDocument({
        anbieter_id,
        organization_id: activeOrg.org_id,
        document_type: documentType,
        file_name: fileName,
        file_url: fileUrl,
        description,
        expiry_date: expiryDate || undefined,
        is_confidential: isConfidential,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplier-documents', anbieter_id] });
      toast({
        title: 'Dokument hochgeladen',
        description: 'Das Dokument wurde erfolgreich hinzugefügt.',
      });
      setOpen(false);
      resetForm();
    },
    onError: (error) => {
      console.error('Error uploading document:', error);
      toast({
        title: 'Fehler',
        description: 'Das Dokument konnte nicht hochgeladen werden.',
        variant: 'destructive',
      });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: (documentId: string) => SRMService.deleteDocument(documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplier-documents', anbieter_id] });
      toast({
        title: 'Dokument gelöscht',
        description: 'Das Dokument wurde erfolgreich entfernt.',
      });
    },
    onError: (error) => {
      console.error('Error deleting document:', error);
      toast({
        title: 'Fehler',
        description: 'Das Dokument konnte nicht gelöscht werden.',
        variant: 'destructive',
      });
    },
  });

  const resetForm = () => {
    setFileName('');
    setFileUrl('');
    setDescription('');
    setExpiryDate('');
    setIsConfidential(false);
    setTags('');
    setDocumentType('other');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Dokumente
          </CardTitle>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Dokument hinzufügen
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Neues Dokument hochladen</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="doc-type">Dokumenttyp</Label>
                  <Select value={documentType} onValueChange={(v) => setDocumentType(v as DocumentType)}>
                    <SelectTrigger id="doc-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(documentTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file-name">Dateiname</Label>
                  <Input
                    id="file-name"
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    placeholder="z.B. Vertrag_2024.pdf"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file-url">Datei-URL</Label>
                  <Input
                    id="file-url"
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://..."
                  />
                  <p className="text-xs text-muted-foreground">
                    URL zum Dokument im Speicher (z.B. Supabase Storage, Google Drive, etc.)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Beschreibung</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Optional: Beschreibung des Dokuments..."
                    className="min-h-[80px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expiry-date">Ablaufdatum (optional)</Label>
                    <Input
                      id="expiry-date"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tags">Tags (kommagetrennt)</Label>
                    <Input
                      id="tags"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="z.B. wichtig, 2024, vertraulich"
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
                    Vertrauliches Dokument
                  </Label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button 
                    onClick={() => uploadDocumentMutation.mutate()}
                    disabled={uploadDocumentMutation.isPending || !fileName || !fileUrl}
                  >
                    {uploadDocumentMutation.isPending ? 'Hochladen...' : 'Hochladen'}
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
            <p>Keine Dokumente vorhanden</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{doc.file_name}</span>
                    <Badge variant="outline">{documentTypeLabels[doc.document_type]}</Badge>
                    {doc.is_confidential && (
                      <Badge variant="secondary" className="gap-1">
                        <Lock className="h-3 w-3" />
                        Vertraulich
                      </Badge>
                    )}
                  </div>
                  {doc.description && (
                    <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>
                      Hochgeladen {formatDistanceToNow(new Date(doc.uploaded_at), { addSuffix: true, locale: de })}
                    </span>
                    {doc.expiry_date && (
                      <span>
                        Gültig bis: {new Date(doc.expiry_date).toLocaleDateString('de-DE')}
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
