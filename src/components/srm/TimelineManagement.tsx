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
import { useToast } from '@/hooks/use-toast';
import { Plus, Calendar, Eye, EyeOff, FileText } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { useOrganization } from '@/providers/OrganizationProvider';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import type { TimelineEventType, EventVisibility } from '@/types/srm';

interface TimelineManagementProps {
  anbieter_id: string;
}

const eventTypeLabels: Record<TimelineEventType, string> = {
  first_contact: 'Erster Kontakt',
  first_rfp: 'Erste RfP',
  first_matter: 'Erstes Mandat',
  assessment: 'Bewertung',
  annual_review: 'Jahresgespräch',
  contract_signed: 'Vertrag unterzeichnet',
  issue_escalation: 'Problemeskalation',
  achievement: 'Erfolg',
  note: 'Notiz'
};

export function TimelineManagement({ anbieter_id }: TimelineManagementProps) {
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
        title: 'Ereignis erstellt',
        description: 'Das Timeline-Ereignis wurde erfolgreich erstellt.',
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
        title: 'Fehler',
        description: 'Das Ereignis konnte nicht erstellt werden.',
        variant: 'destructive',
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Beziehungsverlauf
          </CardTitle>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Neues Ereignis
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Neues Timeline-Ereignis</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="event-type">Ereignistyp</Label>
                  <Select value={eventType} onValueChange={(v) => setEventType(v as TimelineEventType)}>
                    <SelectTrigger id="event-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(eventTypeLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="event-date">Datum</Label>
                  <Input
                    id="event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Titel</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ereignistitel"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Beschreibung</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detaillierte Beschreibung..."
                    className="min-h-[100px]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="visibility">Sichtbarkeit</Label>
                  <Select value={visibility} onValueChange={(v) => setVisibility(v as EventVisibility)}>
                    <SelectTrigger id="visibility">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="internal">Intern</SelectItem>
                      <SelectItem value="shared_with_supplier">Mit Anbieter geteilt</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button 
                    onClick={() => createEventMutation.mutate()}
                    disabled={createEventMutation.isPending || !title}
                  >
                    {createEventMutation.isPending ? 'Erstellen...' : 'Erstellen'}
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
            <p>Keine Ereignisse im Verlauf</p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <div key={event.id} className="border-l-2 border-primary pl-4 py-2">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <Badge variant="outline" className="mb-2">
                      {eventTypeLabels[event.event_type]}
                    </Badge>
                    <h4 className="font-medium">{event.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(event.event_date).toLocaleDateString('de-DE')} •{' '}
                      {formatDistanceToNow(new Date(event.created_at), { addSuffix: true, locale: de })}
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
