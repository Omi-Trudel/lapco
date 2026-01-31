import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Calendar } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { useOrganization } from '@/providers/OrganizationProvider';

interface CreateAnnualReviewDialogProps {
  anbieter_id: string;
  trigger?: React.ReactNode;
}

export function CreateAnnualReviewDialog({ 
  anbieter_id,
  trigger 
}: CreateAnnualReviewDialogProps) {
  const { t } = useTranslation(['srm', 'common']);
  const [open, setOpen] = useState(false);
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().split('T')[0]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrganization();

  const createReviewMutation = useMutation({
    mutationFn: async () => {
      if (!activeOrg?.org_id) throw new Error('No organization selected');
      
      const review = await SRMService.createAnnualReview({
        anbieter_id,
        organization_id: activeOrg.org_id,
        meeting_date: meetingDate,
        attendees_buyer: [],
        attendees_supplier: [],
      });

      return review;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annual-reviews', anbieter_id] });
      toast({
        title: t('srm:annualReviewCreated'),
        description: t('srm:annualReviewCreatedDesc'),
      });
      setOpen(false);
    },
    onError: (error) => {
      console.error('Error creating annual review:', error);
      toast({
        title: t('common:error'),
        description: t('srm:annualReviewCreateError'),
        variant: 'destructive',
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Calendar className="mr-2 h-4 w-4" />
            {t('srm:newAnnualReview')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('srm:newAnnualReview')}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="meeting-date">{t('srm:meetingDate')}</Label>
            <Input
              id="meeting-date"
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('common:cancel')}
            </Button>
            <Button 
              onClick={() => createReviewMutation.mutate()}
              disabled={createReviewMutation.isPending}
            >
              {createReviewMutation.isPending ? t('srm:creating') : t('common:create')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
