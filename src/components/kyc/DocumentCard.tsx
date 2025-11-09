import { useState } from 'react';
import { Download, ExternalLink, MoreVertical, Star, Clock, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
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
import type { KYCDocument, KYCDocumentCategory } from '@/types/kyc';
import { CATEGORY_LABELS, VISIBILITY_LABELS, LANGUAGE_LABELS } from '@/types/kyc';
import { KYCPortalService } from '@/services/kycPortalService';
import { useToast } from '@/hooks/use-toast';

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
        description: `Dokument wurde zu "${CATEGORY_LABELS[newCategory].title}" verschoben`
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

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    const kb = bytes / 1024;
    const mb = kb / 1024;
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${kb.toFixed(0)} KB`;
  };

  if (viewMode === 'list') {
    return (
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
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Grid view
  return (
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

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span>{formatFileSize(document.file_size)}</span>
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
  );
}
