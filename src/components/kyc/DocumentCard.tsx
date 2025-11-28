import { useState } from 'react';
import { Download, ExternalLink, MoreVertical, Star, Clock, Eye, CalendarIcon, AlertTriangle, Trash2 } from 'lucide-react';
import { formatDistanceToNow, format, isBefore, addDays } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { KYCDocument, KYCDocumentCategory, KYCVisibilityLevel } from '@/types/kyc';
import { cn } from '@/lib/utils';
import { CATEGORY_LABELS, VISIBILITY_LABELS, LANGUAGE_LABELS } from '@/types/kyc';
import { KYCPortalService } from '@/services/kycPortalService';
import { useToast } from '@/hooks/use-toast';
import { DeleteConfirmationDialog } from '@/components/ui/delete-confirmation-dialog';

interface DocumentCardProps {
  document: KYCDocument;
  viewMode: 'grid' | 'list';
  onUpdate: () => void;
}

// File icon mapping
const FILE_ICONS: Record<string, string> = {
  'application/pdf': '📄',
  'application/msword': '📝',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
  'application/vnd.ms-excel': '📊',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '📊',
  'application/vnd.ms-powerpoint': '📽️',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '📽️',
};

export function DocumentCard({ document, viewMode, onUpdate }: DocumentCardProps) {
  const { toast } = useToast();
  const [isUpdatingCategory, setIsUpdatingCategory] = useState(false);
  const [isUpdatingMandatory, setIsUpdatingMandatory] = useState(false);
  const [isUpdatingAcknowledgment, setIsUpdatingAcknowledgment] = useState(false);
  const [isUpdatingExpiry, setIsUpdatingExpiry] = useState(false);
  const [isUpdatingVisibility, setIsUpdatingVisibility] = useState(false);
  const [expiryDateOpen, setExpiryDateOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const fileIcon = FILE_ICONS[document.mime_type || ''] || '📎';
  const categoryLabel = CATEGORY_LABELS[document.category];

  const handleDownload = async () => {
    try {
      await KYCPortalService.downloadDocument(document.file_url, document.file_name);
      toast({
        title: 'Download gestartet',
        description: document.file_name
      });
    } catch (error) {
      toast({
        title: 'Download fehlgeschlagen',
        description: 'Bitte versuchen Sie es erneut',
        variant: 'destructive'
      });
    }
  };

  const handleView = () => {
    window.open(document.file_url, '_blank');
  };

  const handleCategoryChange = async (newCategory: KYCDocumentCategory) => {
    setIsUpdatingCategory(true);
    try {
      await KYCPortalService.updateDocument(document.id, {
        category: newCategory
      });
      
      toast({
        title: 'Kategorie aktualisiert',
        description: `Dokument wurde zu \"${CATEGORY_LABELS[newCategory].title}\" verschoben`
      });
      
      onUpdate();
    } catch (error) {
      console.error('Error updating category:', error);
      toast({
        title: 'Fehler',
        description: 'Kategorie konnte nicht aktualisiert werden',
        variant: 'destructive'
      });
    } finally {
      setIsUpdatingCategory(false);
    }
  };

  const handleMandatoryToggle = async (checked: boolean) => {
    setIsUpdatingMandatory(true);
    try {
      await KYCPortalService.updateDocument(document.id, {
        is_mandatory: checked
      });
      
      toast({
        title: 'Pflichtdokument aktualisiert',
        description: checked 
          ? 'Dokument ist nun ein Pflichtdokument' 
          : 'Pflichtdokument-Status entfernt'
      });
      
      onUpdate();
    } catch (error) {
      console.error('Error updating mandatory status:', error);
      toast({
        title: 'Fehler',
        description: 'Pflichtdokument-Status konnte nicht aktualisiert werden',
        variant: 'destructive'
      });
    } finally {
      setIsUpdatingMandatory(false);
    }
  };

  const handleAcknowledgmentToggle = async (checked: boolean) => {
    setIsUpdatingAcknowledgment(true);
    try {
      await KYCPortalService.updateDocument(document.id, {
        requires_acknowledgment: checked
      });
      
      toast({
        title: 'Kenntnisnahme aktualisiert',
        description: checked 
          ? 'Kenntnisnahme ist nun erforderlich' 
          : 'Kenntnisnahme nicht mehr erforderlich'
      });
      
      onUpdate();
    } catch (error) {
      console.error('Error updating acknowledgment:', error);
      toast({
        title: 'Fehler',
        description: 'Kenntnisnahme-Einstellung konnte nicht aktualisiert werden',
        variant: 'destructive'
      });
    } finally {
      setIsUpdatingAcknowledgment(false);
    }
  };

  const handleExpiryDateChange = async (date: Date | undefined) => {
    setIsUpdatingExpiry(true);
    try {
      await KYCPortalService.updateDocument(document.id, {
        expiry_date: date ? date.toISOString() : undefined
      });
      
      toast({
        title: 'Gültigkeitsdatum aktualisiert',
        description: date 
          ? `Gültig bis ${format(date, 'dd.MM.yyyy', { locale: de })}` 
          : 'Ablaufdatum entfernt'
      });
      
      setExpiryDateOpen(false);
      onUpdate();
    } catch (error) {
      console.error('Error updating expiry date:', error);
      toast({
        title: 'Fehler',
        description: 'Ablaufdatum konnte nicht aktualisiert werden',
        variant: 'destructive'
      });
    } finally {
      setIsUpdatingExpiry(false);
    }
  };

  const handleVisibilityChange = async (newVisibility: KYCVisibilityLevel) => {
    setIsUpdatingVisibility(true);
    try {
      await KYCPortalService.updateDocument(document.id, {
        visibility_level: newVisibility
      });
      
      toast({
        title: 'Sichtbarkeit aktualisiert',
        description: `Sichtbar für: ${VISIBILITY_LABELS[newVisibility]}`
      });
      
      onUpdate();
    } catch (error) {
      console.error('Error updating visibility:', error);
      toast({
        title: 'Fehler',
        description: 'Sichtbarkeit konnte nicht aktualisiert werden',
        variant: 'destructive'
      });
    } finally {
      setIsUpdatingVisibility(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const { error } = await KYCPortalService.deleteDocument(document.id);
      
      if (error) throw error;
      
      toast({
        title: 'Dokument gelöscht',
        description: `\"${document.title}\" wurde erfolgreich gelöscht`
      });
      
      onUpdate();
    } catch (error) {
      console.error('Error deleting document:', error);
      toast({
        title: 'Fehler beim Löschen',
        description: 'Das Dokument konnte nicht gelöscht werden',
        variant: 'destructive'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const isExpiringSoon = () => {
    if (!document.expiry_date) return false;
    const expiryDate = new Date(document.expiry_date);
    const thirtyDaysFromNow = addDays(new Date(), 30);
    return isBefore(expiryDate, thirtyDaysFromNow) && !isBefore(expiryDate, new Date());
  };

  const isExpired = () => {
    if (!document.expiry_date) return false;
    return isBefore(new Date(document.expiry_date), new Date());
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    const kb = bytes / 1024;
    const mb = kb / 1024;
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${kb.toFixed(0)} KB`;
  };

  if (viewMode === 'list') {
    return (
      <>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="text-4xl">{fileIcon}</div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-medium truncate">{document.title}</h3>
                  {document.is_mandatory && (
                    <Star className="w-4 h-4 text-red-500 fill-red-500 flex-shrink-0" />
                  )}
                </div>
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Select
                    value={document.category}
                    onValueChange={handleCategoryChange}
                    disabled={isUpdatingCategory}
                  >
                    <SelectTrigger className="w-[220px] h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background border border-border z-[100]">
                      {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Badge variant="secondary">{LANGUAGE_LABELS[document.language]}</Badge>
                  <Badge variant="secondary">v{document.version_number}</Badge>
                  <span>•</span>
                  <span>{formatFileSize(document.file_size)}</span>
                  <span>•</span>
                  <Clock className="w-3 h-3" />
                  <span>
                    {formatDistanceToNow(new Date(document.created_at), {
                      addSuffix: true,
                      locale: de
                    })}
                  </span>
                </div>

                {/* Document Attributes Section */}
                <div className="mt-3 pt-3 border-t grid grid-cols-2 gap-3">
                  {/* Pflichtdokument Toggle */}
                  <div className="flex items-center gap-2">
                    <Switch
                      id={`mandatory-${document.id}`}
                      checked={document.is_mandatory}
                      onCheckedChange={handleMandatoryToggle}
                      disabled={isUpdatingMandatory}
                    />
                    <Label 
                      htmlFor={`mandatory-${document.id}`} 
                      className="text-xs cursor-pointer"
                    >
                      Pflichtdokument
                    </Label>
                  </div>

                  {/* Kenntnisnahme Toggle */}
                  <div className="flex items-center gap-2">
                    <Switch
                      id={`ack-${document.id}`}
                      checked={document.requires_acknowledgment}
                      onCheckedChange={handleAcknowledgmentToggle}
                      disabled={isUpdatingAcknowledgment}
                    />
                    <Label 
                      htmlFor={`ack-${document.id}`} 
                      className="text-xs cursor-pointer"
                    >
                      Kenntnisnahme erforderlich
                    </Label>
                  </div>

                  {/* Gültig bis DatePicker */}
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Gültig bis:</Label>
                    <Popover open={expiryDateOpen} onOpenChange={setExpiryDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className={cn(
                            "h-7 text-xs justify-start",
                            !document.expiry_date && "text-muted-foreground",
                            isExpired() && "border-red-500 text-red-500",
                            isExpiringSoon() && "border-yellow-500 text-yellow-600"
                          )}
                          disabled={isUpdatingExpiry}
                        >
                          <CalendarIcon className="mr-1 h-3 w-3" />
                          {document.expiry_date 
                            ? format(new Date(document.expiry_date), 'dd.MM.yyyy', { locale: de })
                            : 'Kein Datum'
                          }
                          {isExpiringSoon() && (
                            <AlertTriangle className="ml-1 h-3 w-3 text-yellow-600" />
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-background" align="start">
                        <Calendar
                          mode="single"
                          selected={document.expiry_date ? new Date(document.expiry_date) : undefined}
                          onSelect={handleExpiryDateChange}
                          initialFocus
                          className="pointer-events-auto"
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Sichtbarkeit Dropdown */}
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground">Sichtbarkeit:</Label>
                    <Select
                      value={document.visibility_level}
                      onValueChange={handleVisibilityChange}
                      disabled={isUpdatingVisibility}
                    >
                      <SelectTrigger className="h-7 text-xs w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-background border border-border z-[100]">
                        {Object.entries(VISIBILITY_LABELS).map(([key, label]) => (
                          <SelectItem key={key} value={key}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleView}>
                  <Eye className="w-4 h-4 mr-1" />
                  Ansehen
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownload}>
                  <Download className="w-4 h-4" />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleView}>
                      <ExternalLink className="w-4 h-4 mr-2" />
                      In neuem Tab öffnen
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDownload}>
                      <Download className="w-4 h-4 mr-2" />
                      Herunterladen
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Details anzeigen</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => setDeleteDialogOpen(true)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Löschen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardContent>
        </Card>
        <DeleteConfirmationDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onConfirm={handleDelete}
          title="Dokument löschen?"
          description={`Möchten Sie \"${document.title}\" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
          confirmText="Löschen"
          cancelText="Abbrechen"
        />
      </>
    );
  }

  // Grid view
  return (
    <>
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="text-4xl mb-2">{fileIcon}</div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleView}>
                  <Eye className="w-4 h-4 mr-2" />
                  Ansehen
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-2" />
                  Herunterladen
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Details anzeigen</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setDeleteDialogOpen(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Löschen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <CardTitle className="text-base line-clamp-2">
            {document.title}
            {document.is_mandatory && (
              <Star className="inline w-4 h-4 ml-1 text-red-500 fill-red-500" />
            )}
          </CardTitle>
          
          {document.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {document.description}
            </p>
          )}
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="flex flex-col gap-2 mb-3">
            <Select
              value={document.category}
              onValueChange={handleCategoryChange}
              disabled={isUpdatingCategory}
            >
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-background border border-border z-[100]">
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="text-xs">
                {LANGUAGE_LABELS[document.language]}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                v{document.version_number}
              </Badge>
            </div>
          </div>

          {/* Document Attributes Section */}
          <div className="space-y-3 mb-3 pt-3 border-t">
            {/* Pflichtdokument Toggle */}
            <div className="flex items-center gap-2">
              <Switch
                id={`mandatory-grid-${document.id}`}
                checked={document.is_mandatory}
                onCheckedChange={handleMandatoryToggle}
                disabled={isUpdatingMandatory}
              />
              <Label 
                htmlFor={`mandatory-grid-${document.id}`} 
                className="text-xs cursor-pointer"
              >
                Pflichtdokument
              </Label>
            </div>

            {/* Kenntnisnahme Toggle */}
            <div className="flex items-center gap-2">
              <Switch
                id={`ack-grid-${document.id}`}
                checked={document.requires_acknowledgment}
                onCheckedChange={handleAcknowledgmentToggle}
                disabled={isUpdatingAcknowledgment}
              />
              <Label 
                htmlFor={`ack-grid-${document.id}`} 
                className="text-xs cursor-pointer"
              >
                Kenntnisnahme erforderlich
              </Label>
            </div>

            {/* Gültig bis DatePicker */}
            <div className="flex flex-col gap-1">
              <Label className="text-xs text-muted-foreground">Gültig bis:</Label>
              <Popover open={expiryDateOpen} onOpenChange={setExpiryDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn(
                      "h-8 text-xs justify-start",
                      !document.expiry_date && "text-muted-foreground",
                      isExpired() && "border-red-500 text-red-500",
                      isExpiringSoon() && "border-yellow-500 text-yellow-600"
                    )}
                    disabled={isUpdatingExpiry}
                  >
                    <CalendarIcon className="mr-1 h-3 w-3" />
                    {document.expiry_date 
                      ? format(new Date(document.expiry_date), 'dd.MM.yyyy', { locale: de })
                      : 'Kein Datum'
                    }
                    {isExpiringSoon() && (
                      <AlertTriangle className="ml-1 h-3 w-3 text-yellow-600" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-background" align="start">
                  <Calendar
                    mode="single"
                    selected={document.expiry_date ? new Date(document.expiry_date) : undefined}
                    onSelect={handleExpiryDateChange}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Sichtbarkeit Dropdown */}
            <div className="flex flex-col gap-1">
              <Label className="text-xs text-muted-foreground">Sichtbarkeit:</Label>
              <Select
                value={document.visibility_level}
                onValueChange={handleVisibilityChange}
                disabled={isUpdatingVisibility}
              >
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border border-border z-[100]">
                  {Object.entries(VISIBILITY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-xs text-muted-foreground mb-3">
            <Clock className="inline w-3 h-3 mr-1" />
            <span>
              {formatDistanceToNow(new Date(document.created_at), {
                addSuffix: true,
                locale: de
              })}
            </span>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={handleView}>
              <Eye className="w-4 h-4 mr-1" />
              Ansehen
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDelete}
        title="Dokument löschen?"
        description={`Möchten Sie "${document.title}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        confirmText="Löschen"
        cancelText="Abbrechen"
      />
    </>
  );
}
