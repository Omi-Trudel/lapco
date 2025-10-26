import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Save, Star } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { supabase } from '@/integrations/supabase/client';
import type { AssessmentStatus } from '@/types/srm';

interface AssessmentDetailDialogProps {
  assessmentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssessmentDetailDialog({ assessmentId, open, onOpenChange }: AssessmentDetailDialogProps) {
  const [overallRating, setOverallRating] = useState<number>(0);
  const [wouldRehire, setWouldRehire] = useState<boolean>(false);
  const [status, setStatus] = useState<AssessmentStatus>('draft');
  const [criteriaScores, setCriteriaScores] = useState<Record<string, { score: number; comment: string }>>({});
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch assessment details
  const { data: assessment, isLoading } = useQuery({
    queryKey: ['assessment-detail', assessmentId],
    queryFn: () => SRMService.getAssessment(assessmentId),
    enabled: !!assessmentId && open,
  });

  // Fetch rating criteria
  const { data: criteria = [] } = useQuery({
    queryKey: ['rating-criteria'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rating_criteria')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      
      if (error) throw error;
      return data;
    },
  });

  // Fetch existing criteria scores
  const { data: existingScores = [] } = useQuery({
    queryKey: ['criteria-scores', assessmentId],
    queryFn: () => SRMService.getCriteriaScoresByAssessment(assessmentId),
    enabled: !!assessmentId && open,
  });

  useEffect(() => {
    if (assessment) {
      setOverallRating(assessment.overall_rating || 0);
      setWouldRehire(assessment.would_rehire || false);
      setStatus(assessment.status);
    }
  }, [assessment]);

  useEffect(() => {
    if (existingScores.length > 0) {
      const scoresMap: Record<string, { score: number; comment: string }> = {};
      existingScores.forEach(score => {
        scoresMap[score.criteria_id] = {
          score: score.score,
          comment: score.comment || '',
        };
      });
      setCriteriaScores(scoresMap);
    }
  }, [existingScores]);

  const updateAssessmentMutation = useMutation({
    mutationFn: async () => {
      // Update assessment
      await SRMService.updateAssessment(assessmentId, {
        overall_rating: overallRating,
        would_rehire: wouldRehire,
        status,
      });

      // Update or create criteria scores
      for (const criterion of criteria) {
        const scoreData = criteriaScores[criterion.id];
        if (scoreData && scoreData.score > 0) {
          const existingScore = existingScores.find(s => s.criteria_id === criterion.id);
          
          if (existingScore) {
            await SRMService.updateCriteriaScore(existingScore.id, {
              score: scoreData.score,
              comment: scoreData.comment,
            });
          } else {
            await SRMService.createCriteriaScore({
              assessment_id: assessmentId,
              criteria_id: criterion.id,
              score: scoreData.score,
              comment: scoreData.comment,
            });
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessment-detail', assessmentId] });
      queryClient.invalidateQueries({ queryKey: ['criteria-scores', assessmentId] });
      queryClient.invalidateQueries({ queryKey: ['supplier-assessments'] });
      toast({
        title: 'Gespeichert',
        description: 'Die Bewertung wurde erfolgreich aktualisiert.',
      });
      onOpenChange(false);
    },
    onError: (error) => {
      console.error('Error updating assessment:', error);
      toast({
        title: 'Fehler',
        description: 'Die Bewertung konnte nicht gespeichert werden.',
        variant: 'destructive',
      });
    },
  });

  const handleScoreChange = (criteriaId: string, score: number) => {
    setCriteriaScores(prev => ({
      ...prev,
      [criteriaId]: { ...prev[criteriaId], score },
    }));
  };

  const handleCommentChange = (criteriaId: string, comment: string) => {
    setCriteriaScores(prev => ({
      ...prev,
      [criteriaId]: { ...prev[criteriaId], comment },
    }));
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Bewertung wird geladen...</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bewertung bearbeiten</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Overall Rating */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Gesamtbewertung</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Gesamtnote</Label>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="font-semibold">{overallRating.toFixed(1)}</span>
                  </div>
                </div>
                <Slider
                  value={[overallRating]}
                  onValueChange={(v) => setOverallRating(v[0])}
                  min={0}
                  max={5}
                  step={0.5}
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="would-rehire">Würden Sie erneut beauftragen?</Label>
                <Switch
                  id="would-rehire"
                  checked={wouldRehire}
                  onCheckedChange={setWouldRehire}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as AssessmentStatus)}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Entwurf</SelectItem>
                    <SelectItem value="internal_review">Interne Prüfung</SelectItem>
                    <SelectItem value="shared_with_supplier">Mit Anbieter geteilt</SelectItem>
                    <SelectItem value="supplier_feedback_received">Feedback erhalten</SelectItem>
                    <SelectItem value="finalized">Abgeschlossen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Criteria Scores */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Bewertungskriterien</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {criteria.map((criterion) => (
                <div key={criterion.id} className="space-y-3 pb-4 border-b last:border-0">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">{criterion.name}</Label>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 fill-primary text-primary" />
                        <span className="font-semibold">
                          {(criteriaScores[criterion.id]?.score || 0).toFixed(1)}
                        </span>
                      </div>
                    </div>
                    {criterion.description && (
                      <p className="text-sm text-muted-foreground">{criterion.description}</p>
                    )}
                  </div>

                  <Slider
                    value={[criteriaScores[criterion.id]?.score || 0]}
                    onValueChange={(v) => handleScoreChange(criterion.id, v[0])}
                    min={0}
                    max={5}
                    step={0.5}
                    className="w-full"
                  />

                  <Textarea
                    placeholder="Kommentar (optional)"
                    value={criteriaScores[criterion.id]?.comment || ''}
                    onChange={(e) => handleCommentChange(criterion.id, e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button 
              onClick={() => updateAssessmentMutation.mutate()}
              disabled={updateAssessmentMutation.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              {updateAssessmentMutation.isPending ? 'Speichern...' : 'Speichern'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
