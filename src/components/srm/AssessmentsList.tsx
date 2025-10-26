import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Eye, Edit, Star } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import type { AssessmentStatus, AssessmentType } from '@/types/srm';

interface AssessmentsListProps {
  anbieter_id: string;
  onCreateAssessment?: () => void;
  onViewAssessment?: (assessmentId: string) => void;
}

const statusLabels: Record<AssessmentStatus, string> = {
  draft: 'Entwurf',
  internal_review: 'Interne Prüfung',
  shared_with_supplier: 'Mit Anbieter geteilt',
  supplier_feedback_received: 'Feedback erhalten',
  finalized: 'Abgeschlossen'
};

const statusColors: Record<AssessmentStatus, string> = {
  draft: 'bg-muted',
  internal_review: 'bg-blue-100 text-blue-800',
  shared_with_supplier: 'bg-purple-100 text-purple-800',
  supplier_feedback_received: 'bg-yellow-100 text-yellow-800',
  finalized: 'bg-success/10 text-success'
};

const typeLabels: Record<AssessmentType, string> = {
  post_matter: 'Post-Mandat',
  quarterly: 'Quartalsweise',
  annual: 'Jährlich',
  ad_hoc: 'Ad-hoc'
};

export function AssessmentsList({ anbieter_id, onCreateAssessment, onViewAssessment }: AssessmentsListProps) {
  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ['assessments', anbieter_id],
    queryFn: () => SRMService.getAssessmentsByAnbieter(anbieter_id)
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                <div className="h-3 w-full bg-muted animate-pulse rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Assessments</h3>
          <p className="text-sm text-muted-foreground">
            {assessments.length} {assessments.length === 1 ? 'Assessment' : 'Assessments'}
          </p>
        </div>
        <Button onClick={onCreateAssessment}>
          <Plus className="h-4 w-4 mr-2" />
          Neues Assessment
        </Button>
      </div>

      {assessments.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Star className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-center text-muted-foreground mb-4">
              Noch keine Assessments erstellt.<br />
              Beginnen Sie mit der Bewertung dieses Anbieters.
            </p>
            <Button onClick={onCreateAssessment}>
              <Plus className="h-4 w-4 mr-2" />
              Erstes Assessment erstellen
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {assessments.map((assessment) => (
            <Card key={assessment.id} className="hover:bg-accent/50 transition-colors cursor-pointer">
              <CardContent className="p-4" onClick={() => onViewAssessment(assessment.id)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {typeLabels[assessment.assessment_type]}
                      </Badge>
                      <Badge className={statusColors[assessment.status]}>
                        {statusLabels[assessment.status]}
                      </Badge>
                      {assessment.overall_rating && (
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">
                            {assessment.overall_rating.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(assessment.assessment_date).toLocaleDateString('de-DE', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Erstellt {formatDistanceToNow(new Date(assessment.created_at), {
                          addSuffix: true,
                          locale: de
                        })}
                      </p>
                    </div>

                    {assessment.would_rehire !== null && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Would Rehire:</span>
                        <Badge variant={assessment.would_rehire ? "default" : "secondary"}>
                          {assessment.would_rehire ? 'Ja' : 'Nein'}
                        </Badge>
                      </div>
                    )}
                  </div>

                  <Button variant="ghost" size="sm" onClick={(e) => {
                    e.stopPropagation();
                    onViewAssessment(assessment.id);
                  }}>
                    {assessment.status === 'draft' ? (
                      <>
                        <Edit className="h-4 w-4 mr-2" />
                        Bearbeiten
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4 mr-2" />
                        Ansehen
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
