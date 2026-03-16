import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Building2 } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { de, enGB } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';
import { Progress } from '@/components/ui/progress';
import { MigratedTemplateWorkflowBoard as TemplateWorkflowBoard } from "@/components/templates/MigratedTemplateWorkflowBoard";
import { UniversalWorkPackageDrawer } from '@/components/shared/UniversalWorkPackageDrawer';
import { StandardWorkPackage, TemplateData } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';
import { SimpleBidderSubmissionService } from '@/services/SimpleBidderSubmissionService';
import { EdgeDebugger } from '@/utils/edgeDebugger';
import { ExternalTeamStaffingForm, TeamStaffingMember } from '@/components/external/ExternalTeamStaffingForm';

interface RFPInfo {
  id: string;
  title: string;
  deadline?: string;
  organization_name?: string;
}

interface AnbieterBoard {
  id: string;
  rfp_id: string;
  anbieter_id: string;
  board_data: any;
  access_token: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function ExternalAnbieterBoard() {
  const { rfpId, anbieterId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { externalUser } = useExternalAuth();
  const { toast } = useToast();
  const { t, i18n } = useTranslation(['external', 'common']);
  const dateLocale = i18n.language === 'de' ? de : enGB;
  
  const [loading, setLoading] = useState(true);
  const [anbieterBoard, setAnbieterBoard] = useState<AnbieterBoard | null>(null);
  const [rfpInfo, setRFPInfo] = useState<RFPInfo | null>(null);
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  const [rfpInvitationId, setRfpInvitationId] = useState<string | null>(null);
  const [teamStaffing, setTeamStaffing] = useState<TeamStaffingMember[]>([]);
  
  // External drawer states
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [isExternalDrawerOpen, setIsExternalDrawerOpen] = useState(false);
  
  // Save operation lock to prevent concurrent saves
  const saveOperationRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const token = searchParams.get('token');

  // Initialize Edge Performance Observer
  useEffect(() => {
    EdgeDebugger.setupPerformanceObserver();
    return () => EdgeDebugger.reset();
  }, []);

  useEffect(() => {
    if (rfpId && anbieterId && token && externalUser) {
      loadBoardData();
    }
  }, [rfpId, anbieterId, token, externalUser]);

  const loadBoardData = async () => {
    if (!rfpId || !anbieterId || !token || !externalUser) return;

    setLoading(true);
    try {
      console.log('🔧 [BOARD_LOAD] Starting board load with:', { rfpId, anbieterId, token, externalUserId: externalUser.id });

      // Single Token Authority: Always validate through rfp_invitations first
      const { data: invitation, error: invitationError } = await supabase
        .from('rfp_invitations')
        .select('id, rfp_id, anbieter_id, access_token')
        .eq('access_token', token)
        .single();

      console.log('🔧 [BOARD_LOAD] Invitation validation result:', { 
        found: !!invitation, 
        error: invitationError?.message,
        invitationId: invitation?.id,
        rfpMatch: invitation?.rfp_id === rfpId,
        anbieterMatch: invitation?.anbieter_id === anbieterId
      });

      if (invitationError || !invitation) {
        console.error('🔧 [BOARD_LOAD] Invalid access token or invitation not found:', invitationError);
        toast({
          title: t('external:board.errors.accessDenied'),
          description: t('external:board.errors.invalidToken'),
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

      // Verify the invitation matches the requested RFP and Anbieter
      if (invitation.rfp_id !== rfpId || invitation.anbieter_id !== anbieterId) {
        console.error('🔧 [BOARD_LOAD] Token mismatch:', { 
          expectedRfp: rfpId, 
          actualRfp: invitation.rfp_id,
          expectedAnbieter: anbieterId, 
          actualAnbieter: invitation.anbieter_id 
        });
        toast({
          title: t('external:board.errors.accessDenied'),
          description: t('external:board.errors.tokenMismatch'),
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

      // Store invitation ID for use in save/load operations
      setRfpInvitationId(invitation.id);
      console.log('🔧 [BOARD_LOAD] Stored invitation ID:', invitation.id);

      // Now get the board data using the validated RFP and Anbieter IDs
      const { data: boardData, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('*')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      console.log('🔧 [BOARD_LOAD] Board query result:', { 
        success: !boardError, 
        error: boardError?.message, 
        hasData: !!boardData,
        boardId: boardData?.id 
      });

      if (boardError || !boardData) {
        console.error('🔧 [BOARD_LOAD] Board not found:', boardError);
        toast({
          title: t('external:board.errors.boardNotFound'),
          description: t('external:board.errors.boardNotFoundDesc'),
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

      // Get RFP info separately
      const { data: rfpData, error: rfpError } = await supabase
        .from('rfps')
        .select('zusammenfassung, step_data, mandate_id')
        .eq('id', rfpId)
        .single();

      console.log('🔧 [BOARD_LOAD] RFP query result:', { 
        success: !rfpError, 
        error: rfpError?.message,
        title: rfpData?.zusammenfassung,
        mandateId: rfpData?.mandate_id 
      });

      // Get mandate and organization info separately
      let organizationName = '';
      if (rfpData?.mandate_id) {
        const { data: mandateData } = await supabase
          .from('mandates')
          .select('organization_id, title')
          .eq('id', rfpData.mandate_id)
          .single();
        
        console.log('🔧 [BOARD_LOAD] Mandate query result:', { 
          mandateTitle: mandateData?.title,
          orgId: mandateData?.organization_id 
        });
        
        if (mandateData?.organization_id) {
          const { data: orgData } = await supabase
            .from('organizations')
            .select('name')
            .eq('id', mandateData.organization_id)
            .single();
          
          organizationName = orgData?.name || '';
          console.log('🔧 [BOARD_LOAD] Organization name:', organizationName);
        }
      }

      // Set board and RFP info
      setAnbieterBoard(boardData);
      setRFPInfo({
        id: rfpId,
        title: (rfpData?.step_data as any)?.summary?.title || rfpData?.zusammenfassung || 'Unbekannte Ausschreibung',
        deadline: (rfpData?.step_data as any)?.deadline as string,
        organization_name: organizationName
      });

      // Convert board data to template data
      const boardJsonData = boardData.board_data as any;
      const workPackages = boardJsonData?.work_packages || [];
      
      console.log('🔧 [BOARD_LOAD] Work packages found:', workPackages.length);
      
      const templateData: TemplateData = {
        buckets: boardJsonData?.phases || [],
        workPackages: workPackages.map((wp: any) => ({
          id: wp.id || `wp-${Date.now()}-${Math.random()}`,
          title: wp.title || 'Unbenanntes Arbeitspaket',
          description: wp.description || '',
          bucket_id: wp.bucket_id || 'default',
          position: wp.position || 0,
          in_scope: wp.in_scope || [],
          out_of_scope: wp.out_of_scope || [],
          assumptions: wp.assumptions || '',
          pricing_type: wp.pricing_type || 'aufwand',
          pricing_details: wp.pricing_details || {},
          questions: wp.questions || []
        }))
      };
      
      setTemplateData(templateData);

      // Extract team staffing data from board
      const teamStaffingData = boardJsonData?.team_staffing || [];
      setTeamStaffing(teamStaffingData);

      console.log('🔧 [BOARD_LOAD] Board load completed successfully');

    } catch (error) {
      console.error('🔧 [BOARD_LOAD] Error loading board data:', error);
      toast({
        title: t('external:board.errors.loadError'),
        description: t('external:board.errors.loadErrorDesc'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWorkPackageEdit = (workPackage: StandardWorkPackage) => {
    setSelectedWorkPackage(workPackage);
    setIsExternalDrawerOpen(true);
  };

  // Simple data loading using the new service
  const loadSubmissionData = useCallback(async (workPackageId: string) => {
    console.log('📂 [SIMPLE_LOAD] Loading submission data for work package:', workPackageId);
    
    try {
      if (!externalUser || !rfpInvitationId) {
        return { field_data: {}, status: 'draft' };
      }

      const result = await SimpleBidderSubmissionService.loadSubmission(
        workPackageId,
        externalUser.id,
        rfpInvitationId
      );
      
      // Return separated data structures
      return {
        pricing_data: result.pricing_data,
        question_answers: result.question_answers,
        comments: result.comments,
        status: result.status
      };
      
    } catch (error) {
      console.error('❌ [SIMPLE_LOAD] Failed to load submission data:', error);
      return { pricing_data: {}, question_answers: {}, comments: '', status: 'draft' as const };
    }
  }, [externalUser, rfpInvitationId]);

  // Simple save using the new service with debouncing and locking
  const handleExplicitSave = useCallback(async (workPackageId: string, data: any, status: 'draft' | 'submitted') => {
    console.log('💾 [BOARD_SAVE] Save handler called');
    console.log('💾 [BOARD_SAVE] Work package ID:', workPackageId);
    console.log('💾 [BOARD_SAVE] Status:', status);
    console.log('💾 [BOARD_SAVE] Data received:', data);
    console.log('💾 [BOARD_SAVE] External user:', externalUser?.id);
    console.log('💾 [BOARD_SAVE] RFP invitation ID:', rfpInvitationId);
    
    if (!externalUser || !rfpInvitationId) {
      console.error('❌ [BOARD_SAVE] Missing authentication data!');
      toast({
        title: t('common:error'), 
        description: t('external:board.errors.authMissing'),
        variant: "destructive",
      });
      return { success: false, error: 'Missing auth or RFP data' };
    }

    // Check save lock
    if (saveOperationRef.current) {
      console.warn('⏳ [BOARD_SAVE] Save already in progress!');
      toast({
        title: t('external:board.errors.saveInProgress'),
        description: t('external:board.errors.saveInProgressDesc'),
        variant: "default"
      });
      return { success: false, error: 'Save in progress' };
    }

    saveOperationRef.current = true;
    console.log('🔒 [BOARD_SAVE] Save lock acquired');

    try {
      const allFieldData = data;
      console.log('💾 [BOARD_SAVE] Field data structure:', {
        hasPricingData: !!allFieldData.pricing_data,
        hasQuestionAnswers: !!allFieldData.question_answers,
        pricingKeys: Object.keys(allFieldData.pricing_data || {}),
        questionKeys: Object.keys(allFieldData.question_answers || {})
      });

      const saveStatus = status === 'submitted' ? 'submitted' : 'draft';
      console.log('💾 [BOARD_SAVE] Calling SimpleBidderSubmissionService.saveSubmission...');
      
      const result = await SimpleBidderSubmissionService.saveSubmission(
        workPackageId,
        externalUser.id,
        rfpInvitationId,
        allFieldData,
        saveStatus
      );

      console.log('💾 [BOARD_SAVE] Service result:', result);

      if (!result.success) {
        throw new Error(result.error || 'Failed to save submission');
      }

      console.log('✅ [BOARD_SAVE] Save successful');
      return { success: true };

    } catch (error) {
      console.error('❌ [BOARD_SAVE] Exception:', error);
      console.error('❌ [BOARD_SAVE] Stack trace:', error instanceof Error ? error.stack : 'N/A');
      toast({
        title: t('external:board.errors.saveFailed'),
        description: error instanceof Error ? error.message : t('common:unknownError'),
        variant: "destructive"
      });
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    } finally {
      saveOperationRef.current = false;
      console.log('🔓 [BOARD_SAVE] Save lock released');
    }
  }, [externalUser, rfpInvitationId, toast]);

  // Simplified progress - show work package count only
  const progressData = useMemo(() => {
    const totalWorkPackages = templateData?.workPackages.length || 0;
    return {
      totalWorkPackages,
      submittedCount: 0,
      progressPercentage: 0,
      canSubmitProposal: false
    };
  }, [templateData?.workPackages.length]);

  // Save team staffing back to anbieter board
  const handleSaveTeamStaffing = useCallback(async (members: TeamStaffingMember[]) => {
    if (!anbieterBoard || !rfpId || !anbieterId) {
      return { success: false };
    }

    try {
      const currentBoardData = anbieterBoard.board_data as any;
      const updatedBoardData = {
        ...currentBoardData,
        team_staffing: members,
      };

      const { error } = await supabase
        .from('anbieter_rfp_boards')
        .update({ board_data: updatedBoardData, updated_at: new Date().toISOString() })
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId);

      if (error) throw error;

      // Update local state
      setAnbieterBoard((prev) => prev ? { ...prev, board_data: updatedBoardData } : null);
      setTeamStaffing(members);

      return { success: true };
    } catch (error) {
      console.error('❌ [TEAM_SAVE] Error saving team staffing:', error);
      toast({
        title: t('common:error'),
        description: t('common:teamStaffingSaveError'),
        variant: "destructive",
      });
      return { success: false };
    }
  }, [anbieterBoard, rfpId, anbieterId, toast]);

  // Simple progress logging
  useEffect(() => {
    console.log('📊 [PROGRESS] Work packages:', {
      total: progressData.totalWorkPackages,
      progressPercentage: progressData.progressPercentage
    });
  }, [progressData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('external:board.loading')}</p>
        </div>
      </div>
    );
  }

  if (!anbieterBoard || !rfpInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{t('external:board.notAvailable')}</p>
          <Button onClick={() => navigate('/external/dashboard')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('external:board.backToDashboard')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="space-y-6">
            {/* Breadcrumb Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => navigate('/external/dashboard')} 
                  variant="ghost" 
                  size="sm"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
                <div className="text-sm text-muted-foreground">
                  RFP Board
                </div>
              </div>
            </div>

            {/* RFP Info Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold text-legal-gray mb-2">
                      {rfpInfo.title}
                    </h1>
                    {rfpInfo.organization_name && (
                      <div className="flex items-center text-muted-foreground mb-2">
                        <Building2 className="w-4 h-4 mr-2" />
                        {rfpInfo.organization_name}
                      </div>
                    )}
                    {rfpInfo.deadline && (
                      <div className="flex items-center text-muted-foreground">
                        <Clock className="w-4 h-4 mr-2" />
                        {t('external:board.submissionDeadline')}: {format(new Date(rfpInfo.deadline), 'dd.MM.yyyy HH:mm', { locale: dateLocale })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Section */}
                <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{t('external:board.workPackageProgress')}</span>
                    <span className="text-sm text-muted-foreground">
                      {progressData.progressPercentage.toFixed(0)}%
                    </span>
                  </div>
                  <Progress value={progressData.progressPercentage} className="mb-2" />
                  <div className="flex justify-between text-sm">
                    <span>{t('external:board.totalWorkPackages')}: {progressData.totalWorkPackages}</span>
                  </div>
                  <Button 
                    size="sm" 
                    disabled={true}
                    className="w-full mt-4"
                  >
                    {t('external:board.submitFullProposal')}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Team Staffing Form */}
            {templateData && (
              <ExternalTeamStaffingForm
                initialMembers={teamStaffing}
                workPackages={templateData.workPackages.map((wp) => ({
                  id: wp.id,
                  title: wp.title,
                  bucket_id: wp.bucket_id,
                }))}
                onSave={handleSaveTeamStaffing}
              />
            )}

            {/* Template Workflow Board */}
            {templateData && (
              <TemplateWorkflowBoard
                templateId="external-board"
                templateData={templateData}
                onWorkPackageEdit={handleWorkPackageEdit}
                onSave={() => {}} // No-op for external mode
                readOnly={false}
                externalMode={true}
              />
            )}
          </div>
        </main>
      </div>

      {/* Universal Work Package Drawer - External Mode */}
      {selectedWorkPackage && (
        <UniversalWorkPackageDrawer
          open={isExternalDrawerOpen}
          onClose={() => {
            setIsExternalDrawerOpen(false);
            setSelectedWorkPackage(null);
          }}
          workPackage={selectedWorkPackage}
          mode="external"
          isExternal={true}
          canEdit={true}
          loadSubmissionData={loadSubmissionData}
          onExplicitSave={handleExplicitSave}
          buckets={templateData?.buckets}
          allWorkPackages={templateData?.workPackages}
        />
      )}
    </div>
  );
}