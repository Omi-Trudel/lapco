import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Building2, CheckCircle, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Progress } from '@/components/ui/progress';
import { MigratedTemplateWorkflowBoard as TemplateWorkflowBoard } from "@/components/templates/MigratedTemplateWorkflowBoard";
import { ExternalWorkPackageDrawer } from '@/components/external/ExternalWorkPackageDrawer';
import { ExternalWorkPackageCard } from '@/components/external/ExternalWorkPackageCard';
import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';
import { ExternalSubmissionService, type ExternalSubmission } from '@/services/externalSubmissionService';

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

interface RFPInfo {
  id: string;
  title: string;
  deadline?: string;
  organization_name?: string;
}

export default function ExternalAnbieterBoard() {
  const { rfpId, anbieterId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { externalUser } = useExternalAuth();
  const { toast } = useToast();
  
  const [anbieterBoard, setAnbieterBoard] = useState<AnbieterBoard | null>(null);
  const [rfpInfo, setRFPInfo] = useState<RFPInfo | null>(null);
  const [submissions, setSubmissions] = useState<Record<string, ExternalSubmission>>({});
  const [loading, setLoading] = useState(true);
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  
  // External drawer states
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [isExternalDrawerOpen, setIsExternalDrawerOpen] = useState(false);
  const [isCreatingSubmissions, setIsCreatingSubmissions] = useState(false);
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (rfpId && anbieterId && token && externalUser) {
      loadBoardAndSubmissions();
    }
  }, [rfpId, anbieterId, token, externalUser]);

  const loadBoardAndSubmissions = async () => {
    try {
      // Verify access token
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id, access_token, conflict_check_required, conflict_check_completed, status, einreichungsfrist, invitation_title, invitation_description')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || invitationData.access_token !== token) {
        throw new Error('Invalid access token');
      }

      // Check conflict status
      if (invitationData.status === 'conflict_identified' || 
          (invitationData.conflict_check_required && !invitationData.conflict_check_completed)) {
        toast({
          title: 'Konfliktprüfung erforderlich',
          description: 'Bitte schließen Sie zuerst die Konfliktprüfung im Dashboard ab.',
          variant: 'destructive',
        });
        navigate('/external/dashboard');
        return;
      }

      // Load RFP info
      const { data: rfpData, error: rfpError } = await supabase
        .from('rfps')
        .select(`
          id, 
          zusammenfassung,
          mandates!inner(
            title,
            organizations(name)
          )
        `)
        .eq('id', rfpId)
        .single();

      if (!rfpError && rfpData) {
        setRFPInfo({
          id: rfpData.id,
          title: rfpData.mandates?.title || 'Unbekanntes Mandat',
          deadline: invitationData.einreichungsfrist,
          organization_name: rfpData.mandates?.organizations?.name
        });
      }

      // Load anbieter board
      const { data: boardData, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('*')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (boardError) throw boardError;
      
      setAnbieterBoard(boardData);

      // Transform board data for display
      if (boardData.board_data) {
        const boardDataParsed = typeof boardData.board_data === 'string' 
          ? JSON.parse(boardData.board_data) 
          : boardData.board_data;
        
        const buckets: StandardBucket[] = (boardDataParsed.phases || []).map((phase: any, index: number) => 
          WorkPackageService.normalizeBucket(phase, index)
        );

        const workPackages: StandardWorkPackage[] = (boardDataParsed.work_packages || []).map((wp: any) => 
          WorkPackageService.normalizeWorkPackage(wp)
        );

        setTemplateData({ buckets, workPackages });

        // Load existing submissions with enhanced error handling
        const { submissions: existingSubmissions, error: loadError } = await ExternalSubmissionService.loadSubmissions(
          rfpId!,
          anbieterId!,
          externalUser.id
        );

        console.log('🔧 [LOAD_BOARD] Submissions load result:', { 
          existingSubmissions, 
          loadError,
          submissionCount: Object.keys(existingSubmissions).length,
          workPackageCount: workPackages.length
        });

        if (loadError) {
          console.error('🔧 [LOAD_BOARD] Error loading submissions:', loadError);
          
          // Try to create submissions for all work packages (only once)
          if (!isCreatingSubmissions) {
            setIsCreatingSubmissions(true);
            console.log('🔧 [LOAD_BOARD] Attempting to create submissions for all work packages...');
            const { success, error: createError, submissionsCreated } = await ExternalSubmissionService.createSubmissionsForRFP(
              rfpId!,
              anbieterId!,
              externalUser.id
            );

          if (success) {
            console.log(`🔧 [LOAD_BOARD] Successfully created ${submissionsCreated} submissions`);
            
            // Reload submissions after creation
            const { submissions: newSubmissions, error: reloadError } = await ExternalSubmissionService.loadSubmissions(
              rfpId!,
              anbieterId!,
              externalUser.id
            );
            
            if (!reloadError) {
              setSubmissions(newSubmissions);
              console.log('🔧 [LOAD_BOARD] Successfully loaded newly created submissions:', Object.keys(newSubmissions));
              
              if (submissionsCreated && submissionsCreated > 0) {
                toast({
                  title: "Bereit zum Bearbeiten",
                  description: `${submissionsCreated} Arbeitspaket-Eingaben wurden vorbereitet.`,
                });
              }
            } else {
              console.error('🔧 [LOAD_BOARD] Failed to reload submissions after creation:', reloadError);
              setSubmissions({});
            }
          } else {
            console.error('🔧 [LOAD_BOARD] Failed to create submissions:', createError);
            setSubmissions({});
            toast({
              title: "Fehler",
              description: createError || "Fehler beim Vorbereiten der Eingaben",
              variant: "destructive",
            });
          }
          setIsCreatingSubmissions(false);
          }
        } else {
          console.log('🔧 [LOAD_BOARD] Successfully loaded existing submissions:', Object.keys(existingSubmissions));
          setSubmissions(existingSubmissions);
          
          // Check if we have submissions for all work packages
          const missingSubmissions = workPackages.filter((wp: any) => !existingSubmissions[wp.id]);
          if (missingSubmissions.length > 0 && !isCreatingSubmissions) {
            console.log('🔧 [LOAD_BOARD] Some submissions missing, creating them:', missingSubmissions.map((wp: any) => wp.id));
            setIsCreatingSubmissions(true);
            
            // Create missing submissions
            const { success, submissionsCreated } = await ExternalSubmissionService.createSubmissionsForRFP(
              rfpId!,
              anbieterId!,
              externalUser.id
            );
            
            if (success && submissionsCreated && submissionsCreated > 0) {
              // Reload to get complete submission set
              const { submissions: completeSubmissions } = await ExternalSubmissionService.loadSubmissions(
                rfpId!,
                anbieterId!,
                externalUser.id
              );
              setSubmissions(completeSubmissions);
              console.log('🔧 [LOAD_BOARD] Added missing submissions, total now:', Object.keys(completeSubmissions).length);
            }
            setIsCreatingSubmissions(false);
          }
        }
      }
    } catch (error) {
      console.error('Error loading board:', error);
      toast({
        title: "Fehler",
        description: "Board-Daten konnten nicht geladen werden",
        variant: "destructive",
      });
      navigate('/external/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleWorkPackageEdit = (workPackage: StandardWorkPackage) => {
    setSelectedWorkPackage(workPackage);
    setIsExternalDrawerOpen(true);
  };

  const handleSubmissionSave = async (workPackageId: string, data: { pricing_data: any; question_answers: any }) => {
    console.log('🔧 [SUBMISSION_SAVE] Called with:', { 
      workPackageId, 
      data, 
      hasSubmission: !!submissions[workPackageId],
      submissionId: submissions[workPackageId]?.id,
      externalUserId: externalUser?.id
    });
    
    if (!externalUser) {
      console.error('🔧 [SUBMISSION_SAVE] No external user found');
      toast({
        title: "Fehler",
        description: "Benutzer nicht authentifiziert",
        variant: "destructive",
      });
      return;
    }
    
    let submission = submissions[workPackageId];
    
    // If no submission exists or it's temporary, ensure a real one exists
    if (!submission || submission.id.startsWith('temp-')) {
      console.log('🔧 [SUBMISSION_SAVE] No real submission exists, ensuring one...');
      
      const { success: ensureSuccess, submissionId, error: ensureError } = await ExternalSubmissionService.ensureSubmissionExists(
        workPackageId,
        rfpId!,
        anbieterId!,
        externalUser.id
      );
      
      if (ensureSuccess && submissionId) {
        // Reload all submissions to get the updated state
        const { submissions: refreshedSubmissions, error: loadError } = await ExternalSubmissionService.loadSubmissions(
          rfpId!,
          anbieterId!,
          externalUser.id
        );
        
        if (!loadError) {
          setSubmissions(refreshedSubmissions);
          submission = refreshedSubmissions[workPackageId];
          console.log('🔧 [SUBMISSION_SAVE] Ensured and loaded submission:', { 
            submissionId, 
            submission: submission,
            allSubmissionIds: Object.keys(refreshedSubmissions)
          });
        }
      } else {
        console.error('🔧 [SUBMISSION_SAVE] Failed to ensure submission exists:', ensureError);
        toast({
          title: "Fehler",
          description: "Konnte Eingabe nicht vorbereiten: " + ensureError,
          variant: "destructive",
        });
        return;
      }
    }
    
    if (!submission || submission.id.startsWith('temp-')) {
      console.error('🔧 [SUBMISSION_SAVE] Still no real submission after ensure attempt');
      toast({
        title: "Fehler",
        description: "Konnte keine gültige Eingabe erstellen",
        variant: "destructive",
      });
      return;
    }

    // Now save the data
    console.log('🔧 [SUBMISSION_SAVE] Attempting to save with real submission ID:', submission.id);
    const { success, error } = await ExternalSubmissionService.saveSubmission(submission.id, {
      pricing_data: data.pricing_data,
      question_answers: data.question_answers,
      status: 'draft'
    });

    if (success) {
      // Update local state
      setSubmissions(prev => {
        const updated = {
          ...prev,
          [workPackageId]: {
            ...prev[workPackageId],
            pricing_data: data.pricing_data,
            question_answers: data.question_answers,
            status: 'draft' as const,
            updated_at: new Date().toISOString()
          }
        };
        console.log('🔧 [SUBMISSION_SAVE] Updated local state:', { workPackageId, updated: updated[workPackageId] });
        return updated;
      });
      
      toast({
        title: "Gespeichert",
        description: "Ihre Eingaben wurden erfolgreich gespeichert.",
      });
    } else {
      console.error('🔧 [SUBMISSION_SAVE] Save failed:', error);
      toast({
        title: "Fehler beim Speichern",
        description: error || "Unbekannter Fehler",
        variant: "destructive",
      });
    }
  };

  const handleSubmissionSubmit = async (workPackageId: string) => {
    const submission = submissions[workPackageId];
    if (!submission) return;

    const { success, error } = await ExternalSubmissionService.submitSubmission(submission.id);

    if (success) {
      // Update local state
      setSubmissions(prev => ({
        ...prev,
        [workPackageId]: {
          ...prev[workPackageId],
          status: 'submitted',
          submitted_at: new Date().toISOString()
        }
      }));
      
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
  };

  // Calculate progress
  const totalWorkPackages = templateData?.workPackages.length || 0;
  const submittedCount = Object.values(submissions).filter(s => s.status === 'submitted').length;
  const draftCount = Object.values(submissions).filter(s => s.status === 'draft').length;
  const progressPercentage = totalWorkPackages > 0 ? ((submittedCount + draftCount * 0.5) / totalWorkPackages) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Lade Board-Daten...</p>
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
                  {submittedCount} von {totalWorkPackages} Arbeitspaketen eingereicht
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  Eingereicht: {submittedCount}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  Entwurf: {draftCount}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                  Offen: {totalWorkPackages - submittedCount - draftCount}
                </div>
              </div>
            </div>
            <Progress value={progressPercentage} className="w-full" />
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
          onSave={(workPackageId, isFinal) => {
            if (isFinal) {
              handleSubmissionSubmit(selectedWorkPackage.id);
            } else {
              console.log('🔧 [DRAWER_SAVE] Save called but not final - using onPricingChange instead');
            }
          }}
          onPricingChange={(workPackageId, data) => {
            console.log('🔧 [DRAWER_PRICING] Pricing change called:', { workPackageId, data, selectedId: selectedWorkPackage.id });
            handleSubmissionSave(selectedWorkPackage.id, { 
              pricing_data: data, 
              question_answers: {} 
            });
          }}
          mode="external"
          submission={submissions[selectedWorkPackage.id] || {
            id: `temp-${selectedWorkPackage.id}`,
            work_package_id: selectedWorkPackage.id,
            external_user_id: externalUser?.id || '',
            rfp_invitation_id: '',
            pricing_data: {},
            question_answers: {},
            status: 'draft' as const,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            submitted_at: ''
          }}
         />
       )}
    </div>
  );
}