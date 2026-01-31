import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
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
  const { t, i18n } = useTranslation(['srm', 'common']);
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(i18n.language === 'de' ? 'de-DE' : 'en-GB');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getRiskLabel = (risk: string) => {
    switch (risk) {
      case 'low': return t('srm:riskLow');
      case 'medium': return t('srm:riskMedium');
      case 'high': return t('srm:riskHigh');
      default: return risk;
    }
  };

  const exportReport = () => {
    // Create report based on language
    const isEnglish = i18n.language === 'en';
    
    const report = isEnglish ? `
SRM REPORT - ${anbieter_name}
${t('srm:reportGeneratedOn')}: ${formatDate(new Date().toISOString())}

=== ${t('srm:reportOverview')} ===
${t('srm:reportStatus')}: ${anbieter?.preferred_supplier ? t('srm:reportPreferredSupplier') : t('srm:reportStandard')}
${t('srm:reportRiskRating')}: ${anbieter?.risk_rating ? getRiskLabel(anbieter.risk_rating) : t('srm:reportNotRated')}
${t('srm:reportOnboarding')}: ${anbieter?.onboarding_completed ? t('srm:reportCompleted') : t('srm:reportPending')}

=== ${t('srm:reportPerformanceMetrics')} ===
${t('srm:reportAverageRating')}: ${avgRating.toFixed(1)} / 5.0
${t('srm:reportRehireRate')}: ${rehireRate.toFixed(0)}%
${t('srm:reportNumberOfAssessments')}: ${assessments.length}
${t('srm:reportNumberOfAnnualReviews')}: ${reviews.length}

=== ${t('srm:reportRecentAssessments')} ===
${assessments.slice(0, 5).map(a => `
- ${formatDate(a.assessment_date)}: ${a.overall_rating?.toFixed(1) || 'N/A'} ${t('srm:reportStars')}
  ${t('srm:reportStatus')}: ${t(`srm:assessmentStatus.${a.status}`)}
  ${t('srm:assessmentType')}: ${t(`srm:assessmentType.${a.assessment_type}`)}
`).join('')}

=== ${t('srm:reportKPIHistory')} ===
${kpis.slice(0, 3).map(k => `
${t('srm:reportPeriod')}: ${formatDate(k.period_start)} - ${formatDate(k.period_end)}
- ${t('srm:reportAssignedMatters')}: ${k.total_matters_assigned}
- ${t('srm:reportCompletedOnTime')}: ${k.matters_completed_on_time}
- ${t('srm:reportAvgSatisfaction')}: ${k.average_satisfaction_score?.toFixed(1) || 'N/A'}
- ${t('srm:reportTotalSpend')}: ${formatCurrency(k.total_spend)}
- ${t('srm:reportCostSavings')}: ${formatCurrency(k.cost_savings_achieved)}
`).join('')}

=== ${t('srm:reportInternalNotes')} ===
${anbieter?.notes_internal || t('srm:reportNoNotesAvailable')}
    `.trim() : `
SRM BERICHT - ${anbieter_name}
Generiert am: ${formatDate(new Date().toISOString())}

=== ÜBERSICHT ===
Status: ${anbieter?.preferred_supplier ? 'Bevorzugter Lieferant' : 'Standard'}
Risikobewertung: ${anbieter?.risk_rating ? getRiskLabel(anbieter.risk_rating) : 'Nicht bewertet'}
Onboarding: ${anbieter?.onboarding_completed ? 'Abgeschlossen' : 'Ausstehend'}

=== LEISTUNGSKENNZAHLEN ===
Durchschnittliche Bewertung: ${avgRating.toFixed(1)} / 5.0
Wiederbeauftragungsrate: ${rehireRate.toFixed(0)}%
Anzahl Bewertungen: ${assessments.length}
Anzahl Jahresgespräche: ${reviews.length}

=== AKTUELLE BEWERTUNGEN ===
${assessments.slice(0, 5).map(a => `
- ${formatDate(a.assessment_date)}: ${a.overall_rating?.toFixed(1) || 'N/A'} Sterne
  Status: ${t(`srm:assessmentStatus.${a.status}`)}
  Typ: ${t(`srm:assessmentType.${a.assessment_type}`)}
`).join('')}

=== KPI-VERLAUF ===
${kpis.slice(0, 3).map(k => `
Zeitraum: ${formatDate(k.period_start)} - ${formatDate(k.period_end)}
- Zugewiesene Mandate: ${k.total_matters_assigned}
- Pünktlich abgeschlossen: ${k.matters_completed_on_time}
- Durchschn. Zufriedenheit: ${k.average_satisfaction_score?.toFixed(1) || 'N/A'}
- Gesamtausgaben: ${formatCurrency(k.total_spend)}
- Kosteneinsparungen: ${formatCurrency(k.cost_savings_achieved)}
`).join('')}

=== INTERNE NOTIZEN ===
${anbieter?.notes_internal || 'Keine Notizen verfügbar'}
    `.trim();

    // Create blob and download
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SRM_${isEnglish ? 'Report' : 'Bericht'}_${anbieter_name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: t('srm:reportExported'),
      description: t('srm:reportExportedDesc'),
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {t('srm:reporting')}
          </CardTitle>
          <Button onClick={exportReport} variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            {t('srm:exportReport')}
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
                  <span className="text-sm font-medium">{t('srm:avgRating')}</span>
                </div>
                <div className="text-2xl font-bold">{avgRating.toFixed(1)}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('srm:fromAssessments', { count: assessments.length })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-success" />
                  <span className="text-sm font-medium">{t('srm:rehireRate')}</span>
                </div>
                <div className="text-2xl font-bold">{rehireRate.toFixed(0)}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('srm:ofTotal', { count: wouldRehireCount, total: assessments.length })}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm font-medium">{t('srm:annualReviewsCount')}</span>
                </div>
                <div className="text-2xl font-bold">{reviews.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('srm:conducted')}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Status Overview */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">{t('srm:currentStatus')}</h4>
            <div className="flex flex-wrap gap-2">
              {anbieter?.preferred_supplier && (
                <Badge variant="default">{t('srm:preferredSupplier')}</Badge>
              )}
              <Badge variant="outline">
                {t('srm:risk')}: {anbieter?.risk_rating ? getRiskLabel(anbieter.risk_rating) : t('srm:notSet')}
              </Badge>
              {anbieter?.onboarding_completed && (
                <Badge variant="secondary">{t('srm:onboardingCompleted')}</Badge>
              )}
              {anbieter?.contract_end_date && (
                <Badge variant="outline">
                  {t('srm:contractUntil')}: {formatDate(anbieter.contract_end_date)}
                </Badge>
              )}
            </div>
          </div>

          {/* Recent Activity Summary */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">{t('srm:recentActivities')}</h4>
            <div className="space-y-2 text-sm">
              {assessments.length > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{t('srm:lastAssessment')}:</span>
                  <span>{formatDate(assessments[0].assessment_date)}</span>
                </div>
              )}
              {reviews.length > 0 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{t('srm:lastAnnualReview')}:</span>
                  <span>{formatDate(reviews[0].meeting_date)}</span>
                </div>
              )}
              {anbieter?.next_review_due && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">{t('srm:nextReviewLabel')}:</span>
                  <span className="font-medium">{formatDate(anbieter.next_review_due)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
