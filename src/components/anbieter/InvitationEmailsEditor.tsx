import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Mail, Plus, X, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface InvitationEmailsEditorProps {
  anbieterId: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InvitationEmailsEditor({ anbieterId }: InvitationEmailsEditorProps) {
  const { toast } = useToast();
  const { t } = useTranslation('anbieter');
  const queryClient = useQueryClient();
  const [newEmail, setNewEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  const { data: emails = [], isLoading } = useQuery({
    queryKey: ['invitation-emails', anbieterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anbieter')
        .select('invitation_emails')
        .eq('id', anbieterId)
        .single();
      if (error) throw error;
      return (data?.invitation_emails as string[]) || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (updatedEmails: string[]) => {
      const { error } = await supabase
        .from('anbieter')
        .update({ invitation_emails: updatedEmails })
        .eq('id', anbieterId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitation-emails', anbieterId] });
      queryClient.invalidateQueries({ queryKey: ['anbieter', anbieterId] });
      toast({ title: t('invitationEmails.saved') });
    },
    onError: () => {
      toast({ title: t('invitationEmails.saveError'), variant: 'destructive' });
    },
  });

  const addEmail = () => {
    const trimmed = newEmail.trim().toLowerCase();
    if (!trimmed) return;
    if (!EMAIL_REGEX.test(trimmed)) {
      setEmailError(t('invitationEmails.invalidEmail'));
      return;
    }
    if (emails.includes(trimmed)) {
      setEmailError(t('invitationEmails.duplicateEmail'));
      return;
    }
    setEmailError('');
    const updated = [...emails, trimmed];
    saveMutation.mutate(updated);
    setNewEmail('');
  };

  const removeEmail = (email: string) => {
    const updated = emails.filter((e) => e !== email);
    saveMutation.mutate(updated);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addEmail();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Mail className="h-5 w-5" />
          Invitation To (E-Mail-Adressen für RFP-Einladungen)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Diese E-Mail-Adressen erhalten automatisch eine Einladung, wenn diese Kanzlei für einen RFP ausgewählt wird.
        </p>

        {/* Existing emails */}
        {emails.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {emails.map((email) => (
              <Badge key={email} variant="secondary" className="gap-1 py-1 px-3 text-sm">
                <Mail className="h-3 w-3" />
                {email}
                <button
                  onClick={() => removeEmail(email)}
                  className="ml-1 hover:text-destructive"
                  disabled={saveMutation.isPending}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {emails.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground italic">
            Noch keine E-Mail-Adressen hinterlegt. E-Mails werden an den Ansprechpartner gesendet.
          </p>
        )}

        {/* Add new email */}
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="neue-email@kanzlei.de"
            value={newEmail}
            onChange={(e) => {
              setNewEmail(e.target.value);
              setEmailError('');
            }}
            onKeyDown={handleKeyDown}
            className="flex-1"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={addEmail}
            disabled={saveMutation.isPending || !newEmail.trim()}
          >
            <Plus className="h-4 w-4 mr-1" />
            Hinzufügen
          </Button>
        </div>
        {emailError && (
          <p className="text-sm text-destructive">{emailError}</p>
        )}
      </CardContent>
    </Card>
  );
}
