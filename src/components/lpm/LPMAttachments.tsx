import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLPMAttachments } from '@/hooks/useLPMAttachments';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, ExternalLink, Trash2, FileText, Link2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

interface LPMAttachmentsProps {
  taskId: string;
  orgId: string;
  readOnly?: boolean;
}

export function LPMAttachments({ taskId, orgId, readOnly = false }: LPMAttachmentsProps) {
  const { t } = useTranslation('lpm');
  const { user } = useAuth();
  const { attachments, addAttachment, deleteAttachment } = useLPMAttachments(taskId);
  const [isOpen, setIsOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');

  const handleAddLink = async () => {
    if (!linkUrl.trim()) return;
    await addAttachment.mutateAsync({
      task_id: taskId,
      file_name: linkTitle.trim() || linkUrl,
      link_url: linkUrl.trim(),
      link_title: linkTitle.trim() || null,
      attachment_type: 'link',
      uploaded_by: user?.id || null,
      organization_id: orgId,
    } as any);
    setLinkUrl('');
    setLinkTitle('');
    setIsOpen(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">{t('attachments.title')}</h4>
        {!readOnly && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 text-xs">
                <Plus className="h-3 w-3 mr-1" />
                {t('attachments.addLink')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>{t('attachments.addLink')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs">{t('attachments.linkUrl')}</Label>
                  <Input
                    placeholder="https://..."
                    value={linkUrl}
                    onChange={e => setLinkUrl(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">{t('attachments.linkTitle')}</Label>
                  <Input
                    placeholder={t('attachments.linkTitle')}
                    value={linkTitle}
                    onChange={e => setLinkTitle(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <Button onClick={handleAddLink} disabled={!linkUrl.trim()} className="w-full">
                  {t('attachments.addLink')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {attachments.length === 0 && (
        <p className="text-xs text-muted-foreground">{t('attachments.title')}</p>
      )}

      <div className="space-y-1">
        {attachments.map(att => (
          <div
            key={att.id}
            className="flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-muted/50 group"
          >
            {att.attachment_type === 'link' ? (
              <Link2 className="h-4 w-4 text-blue-500 shrink-0" />
            ) : (
              <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <span className="text-sm flex-1 truncate">
              {att.link_title || att.file_name}
            </span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {(att.link_url || att.file_url) && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => window.open(att.link_url || att.file_url || '', '_blank')}
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              )}
              {!readOnly && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => deleteAttachment.mutate(att.id)}
                >
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
