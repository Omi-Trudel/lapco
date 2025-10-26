import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, FileText, Star, TrendingUp } from 'lucide-react';
import { SRMService } from '@/services/srmService';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SRMReportingPanelProps {
  anbieter_id: string;
  anbieter_name: string;
}

export function SRMReportingPanel({ anbieter_id, anbieter_name }: SRMReportingPanelProps) {
  const { toast } = useToast();

  // Fetch summary data
  const { data: assessments = [] } = useQuery({
    queryKey: ['supplier-assessments', anbieter_id],
    queryFn: () => SRMService.getAssessmentsByAnbieter(anbieter_id),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['annual-reviews', anbieter_id],
    queryFn: () => SRMService.getAnnualReviewsByAnbieter(anbieter_id),
  });

  const { data: kpis = [] } = useQuery({
    queryKey: ['supplier-kpis', anbieter_id],
    queryFn: () => SRMService.getKPIsByAnbieter(anbieter_id),
  });

  const { data: anbieter } = useQuery({
    queryKey: ['anbieter-srm', anbieter_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('anbieter')
        .select('*')
        .eq('id', anbieter_id)
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  const avgRating = assessments.length > 0
    ? assessments.reduce((sum, a) => sum + (a.overall_rating || 0), 0) / assessments.length
    : 0;

  const wouldRehireCount = assessments.filter(a => a.would_rehire).length;
  const rehireRate = assessments.length > 0 ? (wouldRehireCount / assessments.length) * 100 : 0;

  const exportReport = () => {
    // Create a simple text report
    const report = `
SRM BERICHT - ${anbieter_name}
Generiert am: ${new Date().toLocaleDateString('de-DE')}

=== ÜBERSICHT ===
Status: ${anbieter?.preferred_supplier ? 'Bevorzugter Lieferant' : 'Standard'}
Risikobewertung: ${anbieter?.risk_rating || 'Nicht bewertet'}
Onboarding: ${anbieter?.onboarding_completed ? 'Abgeschlossen' : 'Ausstehend'}

=== LEISTUNGSKENNZAHLEN ===
Durchschnittliche Bewertung: ${avgRating.toFixed(1)} / 5.0
Wiederbeauftragungsrate: ${rehireRate.toFixed(0)}%
Anzahl Bewertungen: ${assessments.length}
Anzahl Jahresgespräche: ${reviews.length}

=== AKTUELLE BEWERTUNGEN ===
${assessments.slice(0, 5).map(a => `
- ${new Date(a.assessment_date).toLocaleDateString('de-DE')}: ${a.overall_rating?.toFixed(1) || 'N/A'} Sterne
  Status: ${a.status}
  Typ: ${a.assessment_type}
`).join('')}

=== KPI-VERLAUF ===
${kpis.slice(0, 3).map(k => `
Zeitraum: ${new Date(k.period_start).toLocaleDateString('de-DE')} - ${new Date(k.period_end).toLocaleDateString('de-DE')}
- Zugewiesene Mandate: ${k.total_matters_assigned}
- Pünktlich abgeschlossen: ${k.matters_completed_on_time}
- Durchschn. Zufriedenheit: ${k.average_satisfaction_score?.toFixed(1) || 'N/A'}
- Gesamtausgaben: €${k.total_spend.toLocaleString('de-DE')}
- Kosteneinsparungen: €${k.cost_savings_achieved.toLocaleString('de-DE')}
`).join('')}

=== INTERNE NOTIZEN ===
${anbieter?.notes_internal || 'Keine Notizen verfügbar'}
    `.trim();

    // Create blob and download
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SRM_Bericht_${anbieter_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Bericht exportiert',
      description: 'Der SRM-Bericht wurde erfolgreich heruntergeladen.',
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Berichterstattung
          </CardTitle>
          <Button onClick={exportReport} variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Bericht exportieren
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">Durchschn. Bewertung</span>
                </div>
                <div className="text-2xl font-bold">{avgRating.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  aus {assessments.length} Bewertungen
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-success" />
                  <span className="text-sm font-medium">Wiederbeauftragung</span>
                </div>
                <div className="text-2xl font-bold">{rehireRate.toFixed(0)}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {wouldRehireCount} von {assessments.length}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium">Jahresgespräche</span>
                </div>
                <div className="text-2xl font-bold">{reviews.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Durchgeführt
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Status Overview */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Aktuelle Status</h4>
            <div className="flex flex-wrap gap-2">
              {anbieter?.preferred_supplier && (
                <Badge variant="default">Bevorzugter Lieferant</Badge>
              )}
              <Badge variant="outline">
                Risiko: {anbieter?.risk_rating === 'low' ? 'Niedrig' : anbieter?.risk_rating === 'medium' ? 'Mittel' : 'Hoch'}
              </Badge>
              {anbieter?.onboarding_completed && (
                <Badge variant="secondary">Onboarding abgeschlossen</Badge>
              )}
              {anbieter?.contract_end_date && (
                <Badge variant="outline">
                  Vertrag bis: {new Date(anbieter.contract_end_date).toLocaleDateString('de-DE')}
                </Badge>
              )}
            </div>
          </div>

          {/* Recent Activity Summary */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">Letzte Aktivitäten</h4>
            <div className="space-y-2 text-sm">
              {assessments.length > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Letzte Bewertung:</span>
                  <span>{new Date(assessments[0].assessment_date).toLocaleDateString('de-DE')}</span>
                </div>
              )}
              {reviews.length > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Letztes Jahresgespräch:</span>
                  <span>{new Date(reviews[0].meeting_date).toLocaleDateString('de-DE')}</span>
                </div>
              )}
              {anbieter?.next_review_due && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Nächste Überprüfung:</span>
                  <span className="font-medium">{new Date(anbieter.next_review_due).toLocaleDateString('de-DE')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
