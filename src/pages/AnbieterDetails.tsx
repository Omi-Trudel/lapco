import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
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
                <TabsList className="grid w-full grid-cols-7">
                  <TabsTrigger value="profile">{t('anbieter:profile')}</TabsTrigger>
                  <TabsTrigger value="rates">{t('anbieter:rateCard')}</TabsTrigger>
                  <TabsTrigger value="relationship">{t('anbieter:relationship')}</TabsTrigger>
                  <TabsTrigger value="performance">{t('anbieter:performance')}</TabsTrigger>
                  <TabsTrigger value="assessments">{t('anbieter:assessments')}</TabsTrigger>
                  <TabsTrigger value="documents">{t('anbieter:documents')}</TabsTrigger>
                  <TabsTrigger value="reporting">{t('anbieter:reporting')}</TabsTrigger>
                </TabsList>

                <TabsContent value="profile">
                  <AnbieterProfile anbieter={anbieter} />
                </TabsContent>

                <TabsContent value="rates">
                  <AnbieterRateCard anbieter={anbieter} />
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