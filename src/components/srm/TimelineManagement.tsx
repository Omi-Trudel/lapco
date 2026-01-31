import { useState } from 'react';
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
import { useToast } from '@/hooks/use-toast';
import { Plus, Calendar, Eye, EyeOff, FileText } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { formatDistanceToNow } from 'date-fns';
import { de, enGB } from 'date-fns/locale';
import type { TimelineEventType, EventVisibility } from '@/types/srm';

interface TimelineManagementProps {
  anbieter_id: string;
}

const eventTypes: TimelineEventType[] = [
  'first_contact', 'first_rfp', 'first_matter', 'assessment',
  'annual_review', 'contract_signed', 'issue_escalation', 'achievement', 'note'
];

export function TimelineManagement({ anbieter_id }: TimelineManagementProps) {
  const { t, i18n } = useTranslation(['srm', 'common']);
  const dateLocale = i18n.language === 'de' ? de : enGB;

  const [open, setOpen] = useState(false);
  const [eventType, setEventType] = useState<TimelineEventType>('note');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<EventVisibility>('internal');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrganization();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['timeline-events', anbieter_id],
    queryFn: () => SRMService.getTimelineByAnbieter(anbieter_id),
  });

  const createEventMutation = useMutation({
    mutationFn: async () => {
      if (!activeOrg?.org_id) throw new Error('No organization selected');
      
      await SRMService.createTimelineEvent({
        anbieter_id,
        organization_id: activeOrg.org_id,
        event_type: eventType,
        event_date: eventDate,
        title,
        description,
        visibility,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeline-events', anbieter_id] });
      toast({
        title: t('srm:eventCreated'),
        description: t('srm:eventCreatedDesc'),
      });
      setOpen(false);
      setTitle('');
      setDescription('');
      setEventType('note');
      setEventDate(new Date().toISOString().split('T')[0]);
      setVisibility('internal');
    },
    onError: (error) => {
      console.error('Error creating event:', error);
      toast({
        title: t('common:error'),
        description: t('srm:eventCreateError'),
        variant: 'destructive',
      });
    },
  });

  const getEventTypeLabel = (type: TimelineEventType) => {
    return t(`srm:eventTypes.${type}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {t('srm:relationshipTimeline')}
          </CardTitle>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                {t('srm:newEvent')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('srm:newTimelineEvent')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="event-type">{t('srm:eventType')}</Label>
                  <Select value={eventType} onValueChange={(v) => setEventType(v as TimelineEventType)}>
                    <SelectTrigger id="event-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {getEventTypeLabel(type)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="event-date">{t('srm:eventDate')}</Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">{t('srm:title')}</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t('srm:eventTitle')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">{t('common:description')}</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t('common:description') + '...'}
                    className="min-h-[100px]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="visibility">{t('srm:visibility')}</Label>
                  <Select value={visibility} onValueChange={(v) => setVisibility(v as EventVisibility)}>
                    <SelectTrigger id="visibility">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="internal">{t('srm:internal')}</SelectItem>
                      <SelectItem value="shared_with_supplier">{t('srm:sharedWithSupplier')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    {t('common:cancel')}
                  </Button>
                  <Button 
                    onClick={() => createEventMutation.mutate()}
                    disabled={createEventMutation.isPending || !title}
                  >
                    {createEventMutation.isPending ? t('srm:creating') : t('common:create')}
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
              <div key={i} className="h-20 bg-muted animate-pulse rounded" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>{t('srm:noTimelineEvents')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="border-l-2 border-primary pl-4 py-2">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <Badge variant="outline" className="mb-2">
                      {getEventTypeLabel(event.event_type)}
                    </Badge>
                    <h4 className="font-medium">{event.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.event_date).toLocaleDateString(
                        i18n.language === 'de' ? 'de-DE' : 'en-GB'
                      )} •{' '}
                      {formatDistanceToNow(new Date(event.created_at), { addSuffix: true, locale: dateLocale })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {event.visibility === 'shared_with_supplier' ? (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>
                {event.description && (
                  <p className="text-sm text-foreground">{event.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
