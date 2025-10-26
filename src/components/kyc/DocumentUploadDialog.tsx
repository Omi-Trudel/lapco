import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { KYCPortalService } from '@/services/kycPortalService';
import type { KYCDocumentCategory, KYCVisibilityLevel, KYCLanguage } from '@/types/kyc';
import { CATEGORY_LABELS, VISIBILITY_LABELS, LANGUAGE_LABELS } from '@/types/kyc';

interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  organizationId: string;
}

export function DocumentUploadDialog({
  open,
  onOpenChange,
  onSuccess,
  organizationId
}: DocumentUploadDialogProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState<KYCDocumentCategory>('company_information');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibilityLevel, setVisibilityLevel] = useState<KYCVisibilityLevel>('all_firms');
  const [language, setLanguage] = useState<KYCLanguage>('DE');
  const [isMandatory, setIsMandatory] = useState(false);
  const [requiresAcknowledgment, setRequiresAcknowledgment] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Auto-fill title from filename if empty
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file || !title) {
      toast({
        title: 'Fehlende Informationen',
        description: 'Bitte wählen Sie eine Datei aus und geben Sie einen Titel ein',
        variant: 'destructive'
      });
      return;
    }

    setUploading(true);
    try {
      const { error } = await KYCPortalService.uploadDocument(
        file,
        {
          category,
          title,
          description,
          visibility_level: visibilityLevel,
          language,
          is_mandatory: isMandatory,
          requires_acknowledgment: requiresAcknowledgment
        },
        organizationId
      );

      if (error) throw error;

      toast({
        title: 'Dokument hochgeladen',
        description: `${file.name} wurde erfolgreich hochgeladen`
      });
      
      onSuccess();
      resetForm();
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload fehlgeschlagen',
        description: 'Bitte versuchen Sie es erneut',
        variant: 'destructive'
      });
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setTitle('');
    setDescription('');
    setCategory('company_information');
    setVisibilityLevel('all_firms');
    setLanguage('DE');
    setIsMandatory(false);
    setRequiresAcknowledgment(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Dokument hochladen</DialogTitle>
          <DialogDescription>
            Laden Sie ein Dokument in das KYC Portal hoch
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">Datei*</Label>
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              {!file ? (
                <>
                  <Upload className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Datei hierher ziehen oder klicken zum Auswählen
                  </p>
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    className="max-w-xs mx-auto"
                  />
                </>
              ) : (
                <div className="flex items-center justify-center gap-4">
                  <span className="text-sm">{file.name}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Kategorie*</Label>
            <Select value={category} onValueChange={(val) => setCategory(val as KYCDocumentCategory)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([key, { title }]) => (
                  <SelectItem key={key} value={key}>
                    {title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Titel*</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Dokumenttitel"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Beschreibung</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kurze Beschreibung des Dokuments"
              rows={3}
            />
          </div>

          {/* Visibility */}
          <div className="space-y-2">
            <Label>Sichtbarkeit*</Label>
            <RadioGroup value={visibilityLevel} onValueChange={(val) => setVisibilityLevel(val as KYCVisibilityLevel)}>
              {Object.entries(VISIBILITY_LABELS).map(([key, label]) => (
                <div key={key} className="flex items-center space-x-2">
                  <RadioGroupItem value={key} id={key} />
                  <Label htmlFor={key} className="font-normal">{label}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Language */}
          <div className="space-y-2">
            <Label>Sprache*</Label>
            <Select value={language} onValueChange={(val) => setLanguage(val as KYCLanguage)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LANGUAGE_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Mandatory */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="mandatory"
              checked={isMandatory}
              onCheckedChange={(checked) => setIsMandatory(checked as boolean)}
            />
            <Label htmlFor="mandatory" className="font-normal">
              Als Pflichtdokument markieren
            </Label>
          </div>

          {/* Requires Acknowledgment */}
          {isMandatory && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="acknowledgment"
                checked={requiresAcknowledgment}
                onCheckedChange={(checked) => setRequiresAcknowledgment(checked as boolean)}
              />
              <Label htmlFor="acknowledgment" className="font-normal">
                Bestätigung erforderlich
              </Label>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={uploading}
            >
              Abbrechen
            </Button>
            <Button type="submit" disabled={uploading || !file || !title}>
              {uploading ? 'Wird hochgeladen...' : 'Hochladen'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
