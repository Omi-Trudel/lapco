import { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { useOrganization } from '@/providers/OrganizationProvider';
import type { AssessmentType, CreateCriteriaScoreData } from '@/types/srm';
import { supabase } from '@/integrations/supabase/client';

interface CreateAssessmentDialogProps {
  anbieter_id: string;
  mandate_id?: string;
  rfp_id?: string;
  trigger?: React.ReactNode;
}

export function CreateAssessmentDialog({ 
  anbieter_id, 
  mandate_id, 
  rfp_id,
  trigger 
}: CreateAssessmentDialogProps) {
  const [open, setOpen] = useState(false);
  const [assessmentType, setAssessmentType] = useState<AssessmentType>('post_matter');
  const [assessmentDate, setAssessmentDate] = useState(new Date().toISOString().split('T')[0]);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeOrg } = useOrganization();

  // Fetch criteria - removed as bewertungen_categories table doesn't exist
  // Will be handled in assessment detail form later

  const createAssessmentMutation = useMutation({
    mutationFn: async () => {
      if (!activeOrg?.org_id) throw new Error('No organization selected');
      
      const assessment = await SRMService.createAssessment({
        anbieter_id,
        mandate_id,
        rfp_id,
        assessment_type: assessmentType,
        assessment_date: assessmentDate,
        organization_id: activeOrg.org_id,
      });

      return assessment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplier-assessments', anbieter_id] });
      toast({
        title: 'Bewertung erstellt',
        description: 'Die Bewertung wurde erfolgreich erstellt.',
      });
      setOpen(false);
    },
    onError: (error) => {
      console.error('Error creating assessment:', error);
      toast({
        title: 'Fehler',
        description: 'Die Bewertung konnte nicht erstellt werden.',
        variant: 'destructive',
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Neue Bewertung
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Neue Bewertung erstellen</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="assessment-type">Bewertungsart</Label>
            <Select value={assessmentType} onValueChange={(v) => setAssessmentType(v as AssessmentType)}>
              <SelectTrigger id="assessment-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="post_matter">Nach Mandat</SelectItem>
                <SelectItem value="quarterly">Quartalsweise</SelectItem>
                <SelectItem value="annual">Jährlich</SelectItem>
                <SelectItem value="ad_hoc">Ad hoc</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessment-date">Bewertungsdatum</Label>
            <Input
              id="assessment-date"
              type="date"
              value={assessmentDate}
              onChange={(e) => setAssessmentDate(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Abbrechen
            </Button>
            <Button 
              onClick={() => createAssessmentMutation.mutate()}
              disabled={createAssessmentMutation.isPending}
            >
              {createAssessmentMutation.isPending ? 'Erstellen...' : 'Erstellen'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
