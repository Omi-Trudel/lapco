import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Save, Plus, X, Calendar, Users } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import type { AttendeeInfo, ActionItem } from '@/types/srm';

interface AnnualReviewDetailDialogProps {
  reviewId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnnualReviewDetailDialog({ reviewId, open, onOpenChange }: AnnualReviewDetailDialogProps) {
  const [meetingDate, setMeetingDate] = useState('');
  const [attendeesBuyer, setAttendeesBuyer] = useState<AttendeeInfo[]>([]);
  const [attendeesSupplier, setAttendeesSupplier] = useState<AttendeeInfo[]>([]);
  const [performanceSummary, setPerformanceSummary] = useState('');
  const [keyAchievements, setKeyAchievements] = useState('');
  const [challengesDiscussed, setChallengesDiscussed] = useState('');
  const [futureCollaboration, setFutureCollaboration] = useState('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [nextReviewDate, setNextReviewDate] = useState('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch review details
  const { data: review, isLoading } = useQuery({
    queryKey: ['annual-review-detail', reviewId],
    queryFn: () => SRMService.getAnnualReview(reviewId),
    enabled: !!reviewId && open,
  });

  useEffect(() => {
    if (review) {
      setMeetingDate(review.meeting_date?.split('T')[0] || '');
      setAttendeesBuyer(review.attendees_buyer as AttendeeInfo[] || []);
      setAttendeesSupplier(review.attendees_supplier as AttendeeInfo[] || []);
      setPerformanceSummary(review.performance_summary || '');
      setKeyAchievements(review.key_achievements || '');
      setChallengesDiscussed(review.challenges_discussed || '');
      setFutureCollaboration(review.future_collaboration_plans || '');
      setMeetingNotes(review.meeting_notes || '');
      setNextReviewDate(review.next_review_date?.split('T')[0] || '');
    }
  }, [review]);

  const updateReviewMutation = useMutation({
    mutationFn: async () => {
      await SRMService.updateAnnualReview(reviewId, {
        meeting_date: meetingDate,
        attendees_buyer: attendeesBuyer as any,
        attendees_supplier: attendeesSupplier as any,
        performance_summary: performanceSummary,
        key_achievements: keyAchievements,
        challenges_discussed: challengesDiscussed,
        future_collaboration_plans: futureCollaboration,
        meeting_notes: meetingNotes,
        next_review_date: nextReviewDate || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annual-review-detail', reviewId] });
      queryClient.invalidateQueries({ queryKey: ['annual-reviews'] });
      toast({
        title: 'Gespeichert',
        description: 'Das Jahresgespräch wurde erfolgreich aktualisiert.',
      });
      onOpenChange(false);
    },
    onError: (error) => {
      console.error('Error updating review:', error);
      toast({
        title: 'Fehler',
        description: 'Das Jahresgespräch konnte nicht gespeichert werden.',
        variant: 'destructive',
      });
    },
  });

  const addAttendee = (type: 'buyer' | 'supplier') => {
    const newAttendee: AttendeeInfo = { name: '', title: '', email: '' };
    if (type === 'buyer') {
      setAttendeesBuyer([...attendeesBuyer, newAttendee]);
    } else {
      setAttendeesSupplier([...attendeesSupplier, newAttendee]);
    }
  };

  const removeAttendee = (type: 'buyer' | 'supplier', index: number) => {
    if (type === 'buyer') {
      setAttendeesBuyer(attendeesBuyer.filter((_, i) => i !== index));
    } else {
      setAttendeesSupplier(attendeesSupplier.filter((_, i) => i !== index));
    }
  };

  const updateAttendee = (type: 'buyer' | 'supplier', index: number, field: keyof AttendeeInfo, value: string) => {
    if (type === 'buyer') {
      const updated = [...attendeesBuyer];
      updated[index] = { ...updated[index], [field]: value };
      setAttendeesBuyer(updated);
    } else {
      const updated = [...attendeesSupplier];
      updated[index] = { ...updated[index], [field]: value };
      setAttendeesSupplier(updated);
    }
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Jahresgespräch wird geladen...</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Jahresgespräch bearbeiten</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Meeting Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Besprechungsdetails
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="meeting-date">Besprechungsdatum</Label>
                  <Input
                    id="meeting-date"
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="next-review">Nächstes Gespräch</Label>
                  <Input
                    id="next-review"
                    type="date"
                    value={nextReviewDate}
                    onChange={(e) => setNextReviewDate(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendees */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Teilnehmer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Buyer Attendees */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Mandant</Label>
                  <Button size="sm" variant="outline" onClick={() => addAttendee('buyer')}>
                    <Plus className="h-4 w-4 mr-1" />
                    Hinzufügen
                  </Button>
                </div>
                {attendeesBuyer.map((attendee, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2">
                    <Input
                      placeholder="Name"
                      value={attendee.name}
                      onChange={(e) => updateAttendee('buyer', index, 'name', e.target.value)}
                      className="col-span-4"
                    />
                    <Input
                      placeholder="Titel"
                      value={attendee.title || ''}
                      onChange={(e) => updateAttendee('buyer', index, 'title', e.target.value)}
                      className="col-span-3"
                    />
                    <Input
                      placeholder="E-Mail"
                      value={attendee.email || ''}
                      onChange={(e) => updateAttendee('buyer', index, 'email', e.target.value)}
                      className="col-span-4"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeAttendee('buyer', index)}
                      className="col-span-1"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Supplier Attendees */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="font-medium">Anbieter</Label>
                  <Button size="sm" variant="outline" onClick={() => addAttendee('supplier')}>
                    <Plus className="h-4 w-4 mr-1" />
                    Hinzufügen
                  </Button>
                </div>
                {attendeesSupplier.map((attendee, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2">
                    <Input
                      placeholder="Name"
                      value={attendee.name}
                      onChange={(e) => updateAttendee('supplier', index, 'name', e.target.value)}
                      className="col-span-4"
                    />
                    <Input
                      placeholder="Titel"
                      value={attendee.title || ''}
                      onChange={(e) => updateAttendee('supplier', index, 'title', e.target.value)}
                      className="col-span-3"
                    />
                    <Input
                      placeholder="E-Mail"
                      value={attendee.email || ''}
                      onChange={(e) => updateAttendee('supplier', index, 'email', e.target.value)}
                      className="col-span-4"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeAttendee('supplier', index)}
                      className="col-span-1"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Meeting Content */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Besprechungsinhalt</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="performance-summary">Leistungszusammenfassung</Label>
                <Textarea
                  id="performance-summary"
                  value={performanceSummary}
                  onChange={(e) => setPerformanceSummary(e.target.value)}
                  placeholder="Zusammenfassung der Leistung im vergangenen Jahr..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="key-achievements">Wichtige Erfolge</Label>
                <Textarea
                  id="key-achievements"
                  value={keyAchievements}
                  onChange={(e) => setKeyAchievements(e.target.value)}
                  placeholder="Wichtige Erfolge und Meilensteine..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="challenges">Herausforderungen</Label>
                <Textarea
                  id="challenges"
                  value={challengesDiscussed}
                  onChange={(e) => setChallengesDiscussed(e.target.value)}
                  placeholder="Besprochene Herausforderungen..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="future-collaboration">Zukünftige Zusammenarbeit</Label>
                <Textarea
                  id="future-collaboration"
                  value={futureCollaboration}
                  onChange={(e) => setFutureCollaboration(e.target.value)}
                  placeholder="Pläne für die zukünftige Zusammenarbeit..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meeting-notes">Besprechungsnotizen</Label>
                <Textarea
                  id="meeting-notes"
                  value={meetingNotes}
                  onChange={(e) => setMeetingNotes(e.target.value)}
                  placeholder="Allgemeine Notizen zur Besprechung..."
                  className="min-h-[120px]"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button 
              onClick={() => updateReviewMutation.mutate()}
              disabled={updateReviewMutation.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              {updateReviewMutation.isPending ? 'Speichern...' : 'Speichern'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
