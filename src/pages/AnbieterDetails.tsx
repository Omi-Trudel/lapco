import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { OrganizationGuard } from '@/components/shared/OrganizationGuard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { AnbieterProfile } from '@/components/anbieter/AnbieterProfile';
import { AnbieterRateCard } from '@/components/anbieter/AnbieterRateCard';
import { InvitationEmailsEditor } from '@/components/anbieter/InvitationEmailsEditor';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useToast } from '@/hooks/use-toast';
import { PerformanceOverview } from '@/components/srm/PerformanceOverview';
import { AssessmentsList } from '@/components/srm/AssessmentsList';
import { AnnualReviewsList } from '@/components/srm/AnnualReviewsList';
import { SupplierRelationshipTab } from '@/components/srm/SupplierRelationshipTab';
import { CreateAssessmentDialog } from '@/components/srm/CreateAssessmentDialog';
import { CreateAnnualReviewDialog } from '@/components/srm/CreateAnnualReviewDialog';
import { AssessmentDetailDialog } from '@/components/srm/AssessmentDetailDialog';
import { AnnualReviewDetailDialog } from '@/components/srm/AnnualReviewDetailDialog';
import { TimelineManagement } from '@/components/srm/TimelineManagement';
import { DocumentManagement } from '@/components/srm/DocumentManagement';
import { KPIDashboard } from '@/components/srm/KPIDashboard';
import { SRMReportingPanel } from '@/components/srm/SRMReportingPanel';
import { LawyerCard } from '@/components/lawfirms/LawyerCard';
import { CaseStudyCard } from '@/components/lawfirms/CaseStudyCard';
import { AwardBadge } from '@/components/lawfirms/AwardBadge';
import { LawFirmService } from '@/services/lawFirmService';
import type { Lawyer, CaseStudy, Award } from '@/types/lawFirm';

export default function AnbieterDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation(['anbieter', 'providers', 'common']);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);

  const { data: anbieter, isLoading, error } = useQuery({
    queryKey: ['anbieter', id],
    queryFn: async () => {
      if (!id) throw new Error('No anbieter ID provided');
      
      const { data, error } = await supabase
        .from('anbieter')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch lawyers for this anbieter
  const { data: lawyers = [] } = useQuery<Lawyer[]>({
    queryKey: ['anbieter-lawyers', id],
    queryFn: () => LawFirmService.getLawyersByFirm(id!),
    enabled: !!id,
  });

  // Fetch case studies for this anbieter
  const { data: caseStudies = [] } = useQuery<CaseStudy[]>({
    queryKey: ['anbieter-case-studies', id],
    queryFn: () => LawFirmService.getCaseStudiesByFirm(id!),
    enabled: !!id,
  });

  // Fetch awards for this anbieter
  const { data: awards = [] } = useQuery<Award[]>({
    queryKey: ['anbieter-awards', id],
    queryFn: () => LawFirmService.getAwardsByFirm(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <LoadingSpinner />
          </main>
        </div>
      </div>
    );
  }

  if (error || !anbieter) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  {t('anbieter:notFound')}
                </p>
                <div className="flex justify-center mt-4">
                  <Button onClick={() => navigate('/providers')} variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {t('anbieter:backToOverview')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <OrganizationGuard>
          <main className="flex-1 p-6">
            <div className="space-y-6">
              {/* Header with breadcrumb */}
              <div className="flex items-center gap-4">
                <Button 
                  onClick={() => navigate('/providers')} 
                  variant="ghost" 
                  size="sm"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t('providers:title')}
                </Button>
                <div className="flex items-center gap-2">
                  <Building2 className="h-6 w-6 text-muted-foreground" />
                  <h1 className="text-3xl font-bold text-legal-gray">
                    {anbieter.name}
                  </h1>
                </div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="grid w-full grid-cols-10">
                  <TabsTrigger value="profile">{t('anbieter:profile')}</TabsTrigger>
                  <TabsTrigger value="rates">{t('anbieter:rateCard')}</TabsTrigger>
                  <TabsTrigger value="lawyers">{t('anbieter:lawyers')} ({lawyers.length})</TabsTrigger>
                  <TabsTrigger value="references">{t('anbieter:references')} ({caseStudies.length})</TabsTrigger>
                  <TabsTrigger value="awards">{t('anbieter:awards')} ({awards.length})</TabsTrigger>
                  <TabsTrigger value="relationship">{t('anbieter:relationship')}</TabsTrigger>
                  <TabsTrigger value="performance">{t('anbieter:performance')}</TabsTrigger>
                  <TabsTrigger value="assessments">{t('anbieter:assessments')}</TabsTrigger>
                  <TabsTrigger value="documents">{t('anbieter:documents')}</TabsTrigger>
                  <TabsTrigger value="reporting">{t('anbieter:reporting')}</TabsTrigger>
                </TabsList>

                <TabsContent value="profile">
                  <div className="space-y-6">
                    <AnbieterProfile anbieter={anbieter} />
                    <InvitationEmailsEditor anbieterId={anbieter.id} />
                  </div>
                </TabsContent>

                <TabsContent value="rates">
                  <AnbieterRateCard anbieter={anbieter} />
                </TabsContent>

                <TabsContent value="lawyers">
                  {lawyers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {lawyers.map(lawyer => (
                        <LawyerCard key={lawyer.id} lawyer={lawyer} firmId={anbieter.id} />
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="pt-6 text-center text-muted-foreground">
                        {t('anbieter:noLawyers')}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="references">
                  {caseStudies.length > 0 ? (
                    <div className="space-y-4">
                      {caseStudies.map(cs => (
                        <CaseStudyCard key={cs.id} caseStudy={cs} />
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="pt-6 text-center text-muted-foreground">
                        {t('anbieter:noReferences')}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="awards">
                  {awards.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {awards.map(award => (
                        <AwardBadge key={award.id} award={award} />
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="pt-6 text-center text-muted-foreground">
                        {t('anbieter:noAwards')}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="relationship">
                  <SupplierRelationshipTab anbieter={anbieter} />
                </TabsContent>

                <TabsContent value="performance">
                  <div className="space-y-6">
                    <KPIDashboard anbieter_id={anbieter.id} />
                    
                    <PerformanceOverview anbieter_id={anbieter.id} />
                    
                    <TimelineManagement anbieter_id={anbieter.id} />
                    
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>{t('anbieter:annualReviews')}</CardTitle>
                          <CreateAnnualReviewDialog anbieter_id={anbieter.id} />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <AnnualReviewsList 
                          anbieter_id={anbieter.id}
                          onViewReview={(id) => setSelectedReviewId(id)}
                        />
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="assessments">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>{t('anbieter:assessments')}</CardTitle>
                        <CreateAssessmentDialog anbieter_id={anbieter.id} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <AssessmentsList 
                        anbieter_id={anbieter.id}
                        onViewAssessment={(id) => setSelectedAssessmentId(id)}
                      />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="documents">
                  <DocumentManagement anbieter_id={anbieter.id} />
                </TabsContent>

                <TabsContent value="reporting">
                  <SRMReportingPanel anbieter_id={anbieter.id} anbieter_name={anbieter.name} />
                </TabsContent>
              </Tabs>

              {/* Detail Dialogs */}
              {selectedAssessmentId && (
                <AssessmentDetailDialog
                  assessmentId={selectedAssessmentId}
                  open={!!selectedAssessmentId}
                  onOpenChange={(open) => !open && setSelectedAssessmentId(null)}
                />
              )}
              
              {selectedReviewId && (
                <AnnualReviewDetailDialog
                  reviewId={selectedReviewId}
                  open={!!selectedReviewId}
                  onOpenChange={(open) => !open && setSelectedReviewId(null)}
                />
              )}
            </div>
          </main>
        </OrganizationGuard>
      </div>
    </div>
  );
}
