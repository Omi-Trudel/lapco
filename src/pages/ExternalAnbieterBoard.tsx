// Fixed useCallback import issue
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Progress } from '@/components/ui/progress';
import { MigratedTemplateWorkflowBoard as TemplateWorkflowBoard } from "@/components/templates/MigratedTemplateWorkflowBoard";
import { ExternalWorkPackageDrawer } from '@/components/external/ExternalWorkPackageDrawer';
import { StandardWorkPackage, TemplateData } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';
import { ExternalSubmissionService, type ExternalSubmission } from '@/services/externalSubmissionService';
import { EdgeDebugger } from '@/utils/edgeDebugger';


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
  
  const [loading, setLoading] = useState(true);
  const [anbieterBoard, setAnbieterBoard] = useState<AnbieterBoard | null>(null);
  const [rfpInfo, setRFPInfo] = useState<RFPInfo | null>(null);
  const [submissions, setSubmissions] = useState<Record<string, ExternalSubmission>>({});
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  
  // API Infinite Loop Prevention
  const submissionCache = useRef<{ timestamp: number; data: Record<string, ExternalSubmission> }>({ timestamp: 0, data: {} });
  const createRetriesRef = useRef<number>(0);
  const maxRetries = 2;
  const cacheTTL = 5000; // 5 seconds
  
  // External drawer states
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [isExternalDrawerOpen, setIsExternalDrawerOpen] = useState(false);
  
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
          title: "Zugriff verweigert",
          description: "Ungültiger Zugriffstoken oder Einladung nicht gefunden",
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
          title: "Zugriff verweigert",
          description: "Zugriffstoken stimmt nicht mit der angeforderten RFP oder Anbieter überein",
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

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
          title: "Board nicht gefunden",
          description: "Das Anbieter-Board für diese RFP wurde nicht gefunden",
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
        title: rfpData?.zusammenfassung || 'Unbekannte Ausschreibung',
        deadline: (rfpData?.step_data as any)?.einreichungsfrist as string,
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

      // Circuit breaker: Check if we have cached submissions first
      const now = Date.now();
      if (now - submissionCache.current.timestamp < cacheTTL && Object.keys(submissionCache.current.data).length > 0) {
        console.log('🔧 [BOARD_LOAD] Using cached submissions to prevent API loops');
        setSubmissions(submissionCache.current.data);
        return;
      }

      // Load existing submissions with circuit breaker
      const { submissions, error: loadError } = await ExternalSubmissionService.loadSubmissions(rfpId, anbieterId, externalUser.id);
      
      if (loadError && createRetriesRef.current < maxRetries) {
        console.log('🔧 [BOARD_LOAD] Load failed, attempting to create submissions (retry', createRetriesRef.current + 1, '/', maxRetries, ')');
        createRetriesRef.current += 1;
        
        // Add cooldown period between retries
        await new Promise(resolve => setTimeout(resolve, 1000 * createRetriesRef.current));
        
        const createResult = await ExternalSubmissionService.createSubmissionsForRFP(rfpId, anbieterId, externalUser.id);
        
        if (!createResult.success) {
          console.error('🔧 [BOARD_LOAD] Create submissions failed:', createResult.error);
          // Don't retry further to prevent infinite loops
          setSubmissions({});
          return;
        }
        
        // Only reload if create was successful
        const { submissions: retrySubmissions } = await ExternalSubmissionService.loadSubmissions(rfpId, anbieterId, externalUser.id);
        
        // Cache successful result
        submissionCache.current = { timestamp: now, data: retrySubmissions };
        setSubmissions(retrySubmissions);
      } else {
        // Cache and use initial load result
        submissionCache.current = { timestamp: now, data: submissions };
        setSubmissions(submissions);
      }

      console.log('🔧 [BOARD_LOAD] Board load completed successfully');

    } catch (error) {
      console.error('🔧 [BOARD_LOAD] Error loading board data:', error);
      toast({
        title: "Fehler beim Laden",
        description: "Board-Daten konnten nicht geladen werden",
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

  // Request deduplication to prevent rapid-fire calls
  const [activeRequests, setActiveRequests] = useState<Set<string>>(new Set());

  // Load-Only-on-Open: Load submission data when work package is first opened
  const loadSubmissionData = useCallback(async (workPackageId: string) => {
    console.log('📂 [LOAD] Loading submission data for work package:', workPackageId);
    
    try {
      if (!externalUser || !rfpId || !anbieterId) {
        return { pricing_data: {}, question_answers: {}, status: 'draft' };
      }

      // Load existing submissions for this RFP
      const { submissions: loadedSubmissions } = await ExternalSubmissionService.loadSubmissions(
        rfpId,
        anbieterId,
        externalUser.id
      );
      
      const submission = loadedSubmissions[workPackageId];
      return submission ? {
        pricing_data: submission.pricing_data || {},
        question_answers: submission.question_answers || {},
        status: submission.status || 'draft'
      } : { pricing_data: {}, question_answers: {}, status: 'draft' };
      
    } catch (error) {
      console.error('❌ [LOAD] Failed to load submission data:', error);
      return { pricing_data: {}, question_answers: {}, status: 'draft' };
    }
  }, [externalUser, rfpId, anbieterId]);

  // Button-Only-Save: Save only when explicit save buttons are pressed  
  const handleExplicitSave = useCallback(async (workPackageId: string, data: any, status: 'draft' | 'submitted') => {
    console.log('💾 [EXPLICIT_SAVE] Starting explicit save for work package:', workPackageId, { status });
    
    // Prevent duplicate requests
    if (activeRequests.has(workPackageId)) {
      console.log('💾 [EXPLICIT_SAVE] Request already in progress for:', workPackageId);
      return { success: false, error: 'Request in progress' };
    }

    if (!externalUser || !rfpId || !anbieterId) {
      toast({
        title: "Fehler", 
        description: "Authentifizierung oder RFP-Daten fehlen",
        variant: "destructive",
      });
      return { success: false, error: 'Missing auth or RFP data' };
    }

    // Mark request as active
    setActiveRequests(prev => new Set([...prev, workPackageId]));

    try {
      // Ensure submission exists
      const { success: ensureSuccess, submissionId, error: ensureError } = await ExternalSubmissionService.ensureSubmissionExists(
        workPackageId,
        rfpId,
        anbieterId,
        externalUser.id
      );
      
      if (!ensureSuccess || !submissionId) {
        throw new Error(ensureError || 'Failed to create submission');
      }

      // Save the data with explicit status
      const { success, error } = await ExternalSubmissionService.saveSubmission(
        submissionId,
        {
          pricing_data: data.pricing_data || {},
          question_answers: data.question_answers || {},
          status: status
        }
      );

      if (!success) {
        throw new Error(error || 'Failed to save submission');
      }

      // If status is 'submitted', also call submitSubmission
      if (status === 'submitted') {
        const { success: submitSuccess, error: submitError } = await ExternalSubmissionService.submitSubmission(submissionId);
        if (!submitSuccess) {
          throw new Error(submitError || 'Failed to submit');
        }
      }

      // Update local state ONLY after successful save (no event loops)
      setSubmissions(prev => ({
        ...prev,
        [workPackageId]: {
          id: submissionId,
          work_package_id: workPackageId,
          pricing_data: data.pricing_data || {},
          question_answers: data.question_answers || {},
          status: status,
          created_at: prev[workPackageId]?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          submitted_at: status === 'submitted' ? new Date().toISOString() : (prev[workPackageId]?.submitted_at || ''),
          external_user_id: externalUser.id,
          rfp_invitation_id: prev[workPackageId]?.rfp_invitation_id || ''
        }
      }));
      
      console.log('💾 [EXPLICIT_SAVE] Save successful:', { workPackageId, submissionId, status });
      
      toast({
        title: "Erfolgreich gespeichert",
        description: `Arbeitspaket wurde als ${status === 'submitted' ? 'Final' : 'Entwurf'} gespeichert`,
      });

      return { success: true };

    } catch (error) {
      console.error('❌ [EXPLICIT_SAVE] Save failed:', error);
      toast({
        title: "Speichern fehlgeschlagen",
        description: "Bitte versuchen Sie es erneut",
        variant: "destructive",
      });
      return { success: false, error: error.message };
    } finally {
      // Remove request from active set
      setActiveRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(workPackageId);
        return newSet;
      });
    }
  }, [externalUser, rfpId, anbieterId, activeRequests, toast]);

  const handleSubmissionSubmit = async (workPackageId: string) => {
    // Prevent duplicate submit requests
    if (activeRequests.has(workPackageId)) {
      console.log('💾 [SUBMIT] Request already in progress for:', workPackageId);
      return;
    }

    const submission = submissions[workPackageId];
    if (!submission) {
      toast({
        title: "Fehler",
        description: "Keine Submission gefunden",
        variant: "destructive",
      });
      return;
    }

    // Mark request as active
    setActiveRequests(prev => new Set([...prev, workPackageId]));

    try {
      const { success, error } = await ExternalSubmissionService.submitSubmission(submission.id);

      if (success) {
        // 🚨 DEBUGGING: Temporarily disabled to test state-update cascade
        console.log('🔍 [DEBUG_TEST] Would update submission status to submitted for:', workPackageId);
        /* setSubmissions(prev => ({
          ...prev,
          [workPackageId]: {
            ...prev[workPackageId],
            status: 'submitted',
            submitted_at: new Date().toISOString()
          }
        })); */
        
        toast({
          title: "Eingereicht",
          description: "Ihr Arbeitspaket wurde erfolgreich eingereicht.",
        });
      } else {
        toast({
          title: "Fehler beim Einreichen",
          description: error || "Unbekannter Fehler",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('💾 [SUBMIT] Unexpected error:', error);
      toast({
        title: "Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
        variant: "destructive",
      });
    } finally {
      // Remove request from active set
      setActiveRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(workPackageId);
        return newSet;
      });
    }
  };

  // Memoized progress calculations to prevent re-renders
  const progressData = useMemo(() => {
    const totalWorkPackages = templateData?.workPackages.length || 0;
    const submittedCount = Object.values(submissions).filter(s => s.status === 'submitted').length;
    const finalCount = Object.values(submissions).filter(s => s.status === 'final').length;
    const draftCount = Object.values(submissions).filter(s => s.status === 'draft').length;
    const openCount = totalWorkPackages - submittedCount - finalCount - draftCount;
    
    // Progress calculation: submitted = 100%, final = 90%, draft = 50%, open = 0%
    const progressPercentage = totalWorkPackages > 0 ? 
      ((submittedCount * 100 + finalCount * 90 + draftCount * 50) / (totalWorkPackages * 100)) * 100 : 0;
    
    // Validation: Can only submit proposal when all work packages are final or submitted
    const canSubmitProposal = totalWorkPackages > 0 && (finalCount + submittedCount) === totalWorkPackages;
    
    return {
      totalWorkPackages,
      submittedCount,
      finalCount,
      draftCount,
      openCount,
      progressPercentage,
      canSubmitProposal
    };
  }, [templateData?.workPackages.length, submissions]);

  // Conditional logging to prevent excessive console output
  const prevProgressRef = useRef<string>('');
  useEffect(() => {
    const currentProgress = JSON.stringify(progressData);
    if (currentProgress !== prevProgressRef.current) {
      console.log('📊 [PROGRESS_CALC] Status breakdown:', {
        total: progressData.totalWorkPackages,
        submitted: progressData.submittedCount,
        final: progressData.finalCount,
        draft: progressData.draftCount,
        open: progressData.openCount,
        canSubmit: progressData.canSubmitProposal,
        progressPercent: progressData.progressPercentage
      });
      prevProgressRef.current = currentProgress;
    }
  }, [progressData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Board wird geladen...</p>
        </div>
      </div>
    );
  }

  if (!templateData || !rfpInfo) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Board-Daten nicht verfügbar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/external/dashboard')}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Zurück zum Dashboard
              </Button>
              
              <div className="border-l h-6 border-border" />
              
              <div>
                <h1 className="text-xl font-semibold text-foreground">{rfpInfo.title}</h1>
                {rfpInfo.organization_name && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    {rfpInfo.organization_name}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {rfpInfo.deadline && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Frist: {format(new Date(rfpInfo.deadline), 'dd.MM.yyyy HH:mm', { locale: de })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Card */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-medium">Fortschritt</h2>
                <p className="text-sm text-muted-foreground">
                  {progressData.submittedCount + progressData.finalCount} von {progressData.totalWorkPackages} Arbeitspaketen bereit zur Einreichung
                </p>
                {!progressData.canSubmitProposal && (
                  <p className="text-sm text-amber-600 mt-1">
                    ⚠️ Alle Arbeitspakete müssen "Final" oder "Eingereicht" sein, bevor das Angebot eingereicht werden kann
                  </p>
                )}
                {progressData.canSubmitProposal && (
                  <p className="text-sm text-green-600 mt-1">
                    ✅ Bereit zur Einreichung des Gesamtangebots
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  Eingereicht: {progressData.submittedCount}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  Final: {progressData.finalCount}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  Entwurf: {progressData.draftCount}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  Offen: {progressData.openCount}
                </div>
              </div>
            </div>
            <Progress value={progressData.progressPercentage} className="w-full" />
          </CardContent>
        </Card>

        {/* Template Board */}
        <TemplateWorkflowBoard
          templateId=""
          templateData={templateData}
          onSave={() => {}}
          externalMode={true}
          onWorkPackageEdit={handleWorkPackageEdit}
        />
      </div>

      {/* External Drawer */}
      {selectedWorkPackage && (
        <ExternalWorkPackageDrawer
          workPackage={selectedWorkPackage}
          open={isExternalDrawerOpen}
          onClose={() => {
            setIsExternalDrawerOpen(false);
            setSelectedWorkPackage(null);
          }}
          mode="external"
          loadSubmissionData={loadSubmissionData}
          onExplicitSave={handleExplicitSave}
        />
      )}
    </div>
  );
}