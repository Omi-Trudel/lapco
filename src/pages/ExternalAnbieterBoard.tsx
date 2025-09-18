import React, { useState, useEffect, useRef } from 'react';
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
import { ExternalService } from '@/services/externalService';
import { StandardWorkPackage, StandardBucket, TemplateData } from '@/types/workpackage';
import { WorkPackageService } from '@/services/workPackageService';
import { WorkPackageSubmissionService } from '@/services/workPackageSubmissionService';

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

interface AnbieterSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  assumptions: string[];
  status: string;
  submitted_at: string; // Make this required to match ExternalSubmission
}

export default function ExternalAnbieterBoard() {
  const { rfpId, anbieterId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { externalUser } = useExternalAuth();
  const { toast } = useToast();
  
  const [anbieterBoard, setAnbieterBoard] = useState<AnbieterBoard | null>(null);
  const [submissions, setSubmissions] = useState<Record<string, AnbieterSubmission>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [templateData, setTemplateData] = useState<TemplateData | null>(null);
  
  // External drawer states
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<StandardWorkPackage | null>(null);
  const [isExternalDrawerOpen, setIsExternalDrawerOpen] = useState(false);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);
  const submissionsRef = useRef<Record<string, AnbieterSubmission>>({});
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (rfpId && anbieterId && token && externalUser) {
      loadAnbieterBoard();
    }
  }, [rfpId, anbieterId, token, externalUser]);

  // Keep ref in sync with submissions state
  useEffect(() => {
    submissionsRef.current = submissions;
  }, [submissions]);

  // Cleanup auto-save timer on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }
    };
  }, [autoSaveTimer]);

  const loadAnbieterBoard = async () => {
    try {
      // Verify access using RFP invitation token and enforce conflict check gating
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id, access_token, conflict_check_required, conflict_check_completed, status')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || invitationData.access_token !== token) {
        throw new Error('Invalid access token');
      }

      // Block access if conflict check is required and not completed, or if a conflict was identified
      if (invitationData.status === 'conflict_identified' || (invitationData.conflict_check_required && !invitationData.conflict_check_completed)) {
        toast({
          title: 'Konfliktprüfung erforderlich',
          description: 'Bitte schließen Sie zuerst die Konfliktprüfung im Dashboard ab.',
          variant: 'destructive',
        });
        navigate('/external/dashboard');
        return;
      }

      // Load anbieter board
      const { data: boardData, error: boardError } = await supabase
        .from('anbieter_rfp_boards')
        .select('*')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (boardError) throw boardError;
      
      // Anbieter board data loaded
      setAnbieterBoard(boardData);

      // Transform board data for TemplateWorkflowBoard
      if (boardData.board_data) {
        const boardDataParsed = typeof boardData.board_data === 'string' 
          ? JSON.parse(boardData.board_data) 
          : boardData.board_data;
        
        // Enhanced transform for complete matter template fidelity
        // External board data structure processed
        
        const buckets: StandardBucket[] = (boardDataParsed.phases || []).map((phase: any, index: number) => 
          WorkPackageService.normalizeBucket(phase, index)
        );

        const workPackages: StandardWorkPackage[] = (boardDataParsed.work_packages || []).map((wp: any) => 
          WorkPackageService.normalizeWorkPackage(wp)
        );

        setTemplateData({ buckets, workPackages });

        // ENHANCED: Ensure all submissions exist before loading
        if (externalUser) {
          // First, ensure all submissions exist for all work packages
          const ensureResult = await WorkPackageSubmissionService.ensureSubmissionsExist(
            rfpId!, 
            anbieterId!, 
            externalUser.id
          );
          
          if (ensureResult.error) {
            console.warn('Failed to ensure submissions exist:', ensureResult.error);
          }

          const workPackageIds = workPackages.map(wp => wp.id);
          // Also try to match by original template ID in case of legacy data
          const originalTemplateIds = workPackages
            .map(wp => (wp as any).original_template_id)
            .filter(Boolean);
          const allPossibleIds = [...workPackageIds, ...originalTemplateIds];
          
          console.log('🔍 [ENHANCED_SUBMISSIONS_LOADING] ID Mapping Debug:', {
            workPackageCount: workPackages.length,
            workPackageIds,
            originalTemplateIds,
            allPossibleIds,
            externalUserId: externalUser.id,
            invitationId: invitationData.id,
            ensureSubmissionsResult: ensureResult.error ? 'failed' : 'success'
          });
          
            if (allPossibleIds.length > 0) {
              const { data: submissionsData, error: submissionsError } = await supabase
                .from('external_work_package_submissions')
                .select('*')
                .eq('external_user_id', externalUser.id)
                .eq('rfp_invitation_id', invitationData.id)
                .in('work_package_id', allPossibleIds);

              console.log('🔍 [SUBMISSIONS LOADING] Database Query Result:', {
                submissionsFound: submissionsData?.length || 0,
                submissionsError,
                submissionsData: submissionsData?.map(s => ({
                  id: s.id,
                  work_package_id: s.work_package_id,
                  status: s.status,
                  has_pricing_data: !!s.pricing_data,
                  hourly_rates_in_pricing: Object.keys(s.pricing_data || {}).filter(k => 
                    ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate'].includes(k) ||
                    k.startsWith('rate_') ||
                    k.startsWith('associate_')
                  )
                }))
              });

              if (submissionsError) {
                console.error('Error loading submissions:', submissionsError);
                setSubmissions({});
              } else {
                const submissionsMap: Record<string, AnbieterSubmission> = {};
                
                submissionsData?.forEach((sub) => {
                  console.log(`🔍 [SUBMISSIONS MAPPING] Processing submission:`, {
                    submissionId: sub.id,
                    storedWorkPackageId: sub.work_package_id,
                    pricing_data: sub.pricing_data,
                    trying_to_match: 'Looking for work package...'
                  });
                  
                  // Map submission to current work package ID (might be different from stored ID)
                  const currentWorkPackage = workPackages.find(wp => 
                    wp.id === sub.work_package_id || (wp as any).original_template_id === sub.work_package_id
                  );
                  
                  console.log(`🔍 [SUBMISSIONS MAPPING] Match result:`, {
                    submissionId: sub.id,
                    storedWorkPackageId: sub.work_package_id,
                    foundMatch: !!currentWorkPackage,
                    matchedWorkPackageId: currentWorkPackage?.id,
                    matchedWorkPackageTitle: currentWorkPackage?.title,
                    matchType: currentWorkPackage && currentWorkPackage.id === sub.work_package_id ? 'direct_id_match' : 
                              currentWorkPackage && (currentWorkPackage as any).original_template_id === sub.work_package_id ? 'template_id_match' : 'no_match'
                  });
                  
                  if (currentWorkPackage) {
                    const mappedSubmission = {
                      id: sub.id,
                      work_package_id: currentWorkPackage.id,
                      pricing_data: sub.pricing_data,
                      question_answers: sub.question_answers || {},
                      assumptions: (sub.pricing_data as any)?.assumptions || [],
                      status: sub.status,
                      submitted_at: sub.submitted_at || '' // Ensure string value
                    };
                    
                    submissionsMap[currentWorkPackage.id] = mappedSubmission;
                    
                    console.log(`🔍 [SUBMISSIONS MAPPING] Added to map:`, {
                      key: currentWorkPackage.id,
                      submission: mappedSubmission,
                      hourlyRatesKeys: Object.keys(sub.pricing_data || {}).filter(k => 
                        ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate'].includes(k) ||
                        k.startsWith('rate_') ||
                        k.startsWith('associate_')
                      )
                    });
                  } else {
                    console.warn(`🔍 [SUBMISSIONS MAPPING] No match found for submission:`, {
                      submissionId: sub.id,
                      storedWorkPackageId: sub.work_package_id,
                      availableWorkPackages: workPackages.map(wp => ({
                        id: wp.id,
                        title: wp.title,
                        original_template_id: (wp as any).original_template_id
                      }))
                    });
                  }
                });
                
                console.log('🔍 [SUBMISSIONS LOADING] Final submissions map:', {
                  totalMapped: Object.keys(submissionsMap).length,
                  mappedKeys: Object.keys(submissionsMap),
                  submissionsMap: Object.entries(submissionsMap).map(([key, sub]) => ({
                    workPackageId: key,
                    submissionId: sub.id,
                    status: sub.status,
                    hourlyRatesInPricing: Object.keys(sub.pricing_data || {}).filter(k => 
                      ['equity_partner', 'partner', 'counsel', 'senior_associate', 'associate'].includes(k) ||
                      k.startsWith('rate_') ||
                      k.startsWith('associate_')
                    )
                  }))
                });
                
                setSubmissions(submissionsMap);
              }
            } else {
              setSubmissions({});
            }
        }
      }
    } catch (error) {
      console.error('Error loading Anbieter board:', error);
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

  // Handle work package editing with fresh data refresh
  const handleWorkPackageEdit = async (workPackage: StandardWorkPackage) => {
    try {
      // Refresh submission data for this work package to ensure we have the latest data
      if (externalUser && anbieterBoard) {
        const { data: invitationData, error: invError } = await supabase
          .from('rfp_invitations')
          .select('id')
          .eq('rfp_id', rfpId)
          .eq('anbieter_id', anbieterId)
          .single();

        if (!invError && invitationData) {
          const { data: freshSubmission, error: submissionError } = await supabase
            .from('external_work_package_submissions')
            .select('*')
            .eq('external_user_id', externalUser.id)
            .eq('rfp_invitation_id', invitationData.id)
            .eq('work_package_id', workPackage.id)
            .single();

          if (!submissionError && freshSubmission) {
            // Update local state with fresh data from database
            setSubmissions(prev => ({
              ...prev,
              [workPackage.id]: {
                id: freshSubmission.id,
                work_package_id: workPackage.id,
                pricing_data: freshSubmission.pricing_data,
                question_answers: freshSubmission.question_answers || {},
                assumptions: [],
                status: freshSubmission.status,
                submitted_at: freshSubmission.submitted_at || ''
              }
            }));

            console.log('🔍 [FRESH_DATA] Refreshed submission for drawer:', {
              workPackageId: workPackage.id,
              freshPricingData: freshSubmission.pricing_data,
              timestamp: new Date().toISOString()
            });
          }
        }
      }
    } catch (error) {
      console.error('Error refreshing submission data:', error);
    }

    // Open drawer with refreshed data
    setSelectedWorkPackage(workPackage);
    setIsExternalDrawerOpen(true);
  };

  // Handle pricing changes in the drawer with auto-save
  const handlePricingChange = (workPackageId: string, pricingData: Record<string, any>) => {
    console.log('🔍 [PRICING_CHANGE] Parent function called with:', {
      workPackageId,
      pricingData,
      dataKeys: Object.keys(pricingData),
      existingSubmission: submissionsRef.current[workPackageId]?.pricing_data,
      functionExists: true,
      timestamp: new Date().toISOString()
    });

    setSubmissions(prev => {
      const currentSubmission = prev[workPackageId] || {
        id: `temp-${workPackageId}`,
        work_package_id: workPackageId,
        pricing_data: {},
        question_answers: {},
        assumptions: [],
        status: 'open',
        submitted_at: '' // Add default value
      };
      
      // Separate question answers from pricing data
      const questionAnswers: Record<string, any> = {};
      const actualPricingData: Record<string, any> = {};
      
      Object.entries(pricingData).forEach(([key, value]) => {
        if (key.startsWith('question_')) {
          questionAnswers[key] = value;
        } else {
          actualPricingData[key] = value;
        }
      });

      const newSubmissions = {
        ...prev,
        [workPackageId]: {
          ...currentSubmission,
          pricing_data: {
            ...currentSubmission.pricing_data,
            ...actualPricingData
          },
          question_answers: {
            ...currentSubmission.question_answers,
            ...questionAnswers
          }
        }
      };
      
      console.log('🔍 [PRICING_CHANGE] State update:', {
        workPackageId,
        oldPricingData: currentSubmission.pricing_data,
        newActualPricingData: actualPricingData,
        finalPricingData: newSubmissions[workPackageId].pricing_data,
        equityPartnerCheck: {
          old: currentSubmission.pricing_data?.equity_partner,
          new: actualPricingData.equity_partner,
          final: newSubmissions[workPackageId].pricing_data.equity_partner
        }
      });
      
      // Update the ref with current submissions
      submissionsRef.current = newSubmissions;
      return newSubmissions;
    });

    // Auto-save after 2 seconds of inactivity
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }
    
    const timer = setTimeout(async () => {
      try {
        // Use the ref to get the current submissions state
        const submission = submissionsRef.current[workPackageId];
        if (submission) {
          console.log('🔍 [AUTO_SAVE] Triggering auto-save for work package:', workPackageId);
          await handleExternalSubmissionSave(workPackageId, submission, false);
        }
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, 6000);
    
    setAutoSaveTimer(timer);
  };

  // Handle save from ExternalWorkPackageDrawer
  const handleDrawerSave = async (workPackageId: string, isFinal: boolean) => {
    // Clear auto-save timer to prevent race conditions
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      setAutoSaveTimer(null);
    }
    
    const submission = submissions[workPackageId];
    if (!submission) return;
    
    console.log('🔍 [ExternalAnbieterBoard.handleDrawerSave] Saving with data:', {
      workPackageId,
      isFinal,
      submissionData: submission,
      timestamp: new Date().toISOString()
    });

    await handleExternalSubmissionSave(workPackageId, submission, isFinal);
    setIsExternalDrawerOpen(false);
  };

  // Handle external submission saves - ENHANCED with auto-creation
  const handleExternalSubmissionSave = async (workPackageId: string, submissionData: any, isFinal = false, forceStatus?: string) => {
    if (!externalUser || !anbieterBoard) return;
    
    setSaving(true);
    try {
      // Get the correct RFP invitation ID
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError) throw invError;

      // ENHANCED: Ensure submission exists before saving data
      const dataToSave = {
        work_package_id: workPackageId,
        external_user_id: externalUser.id,
        rfp_invitation_id: invitationData.id,
        pricing_data: submissionData.pricing_data || {}, // Ensure object exists
        question_answers: submissionData.question_answers || {},
        status: forceStatus || (isFinal ? 'final' : 'draft'),
        ...(isFinal && { submitted_at: new Date().toISOString() })
      };

      console.log('🔍 [ENHANCED_SAVE] About to save:', {
        workPackageId,
        dataToSave,
        pricingDataKeys: Object.keys(dataToSave.pricing_data),
        hasExternalUser: !!externalUser,
        invitationId: invitationData.id
      });

      const { data: savedData, error } = await supabase
        .from('external_work_package_submissions')
        .upsert(dataToSave, {
          onConflict: 'work_package_id,external_user_id'
        })
        .select()
        .single();

      if (error) throw error;

      // SIMPLE: Update local state with exact saved data
      const updatedSubmission = {
        id: savedData.id,
        work_package_id: workPackageId,
        pricing_data: savedData.pricing_data, // Exact data from database
        question_answers: savedData.question_answers || {},
        assumptions: [],
        status: savedData.status,
        submitted_at: savedData.submitted_at || ''
      };

      console.log('🔍 [SAVE SUCCESS] Updated submission:', {
        workPackageId,
        updatedSubmission,
        savedDataFromDB: savedData,
        pricingDataKeys: Object.keys(savedData.pricing_data || {})
      });

      // Single state update to prevent race conditions
      setSubmissions(prev => {
        const newSubmissions = {
          ...prev,
          [workPackageId]: updatedSubmission
        };
        
        // Keep ref in sync
        submissionsRef.current = newSubmissions;
        
        console.log('🔍 [STATE UPDATE] Final submissions state:', {
          workPackageId,
          newSubmissionForWP: newSubmissions[workPackageId],
          allSubmissionKeys: Object.keys(newSubmissions)
        });
        
        return newSubmissions;
      });

      const finalStatus = forceStatus || (isFinal ? 'final' : 'draft');
      toast({
        title: finalStatus === 'final' ? "Work Package marked as Final" : 
               finalStatus === 'draft' ? "Saved as Draft" : "Work Package reopened",
        description: finalStatus === 'final' ? "Work package is ready for submission" : 
                    finalStatus === 'draft' ? "Your changes have been saved" : "Work package is now editable",
      });

    } catch (error) {
      console.error('Error saving submission:', error);
      toast({
        title: "Fehler",
        description: "Speichern fehlgeschlagen",
        variant: "destructive",
      });
      throw error;
    } finally {
      setSaving(false);
    }
  };

  // Placeholder for template data saving (not used in external mode)
  const handleTemplateSave = async (data: TemplateData) => {
    // External mode doesn't save template structure changes
    // Template save ignored in external mode
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Board wird geladen...</div>
      </div>
    );
  }

  if (!anbieterBoard) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Board nicht gefunden</div>
      </div>
    );
  }

  // Calculate progress
  const totalWorkPackages = templateData?.workPackages.length || 0;
  const completedWorkPackages = Object.values(submissions).filter(s => s.status === 'final').length;
  const draftWorkPackages = Object.values(submissions).filter(s => s.status === 'draft').length;
  const progressPercentage = totalWorkPackages > 0 ? (completedWorkPackages / totalWorkPackages) * 100 : 0;
  const canSubmitProposal = totalWorkPackages > 0 && completedWorkPackages === totalWorkPackages;

  // Handle overall proposal submission
  const handleOverallSubmission = async () => {
    if (!anbieterBoard) return;
    
    setSaving(true);
    try {
      // Get the RFP invitation ID
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError) throw invError;

      const result = await ExternalService.submitProposal(invitationData.id);
      
      if (result.error) {
        throw result.error;
      }

      toast({
        title: "Proposal Submitted Successfully",
        description: "Your complete proposal has been submitted to the client.",
      });

      // Optionally redirect or refresh
      loadAnbieterBoard();
      
    } catch (error) {
      console.error('Error submitting proposal:', error);
      toast({
        title: "Submission Failed",
        description: error instanceof Error ? error.message : "Failed to submit proposal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" size="sm" onClick={() => navigate('/external/dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Zurück zum Dashboard
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">RFP Angebots-Board</h1>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Building2 className="w-4 h-4" />
                  <span>RFP #{rfpId?.slice(-8)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>Erstellt: {format(new Date(anbieterBoard.created_at), 'PPP', { locale: de })}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Progress Section */}
          {totalWorkPackages > 0 && (
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Proposal Progress</span>
                <span className="text-sm text-muted-foreground">
                  {completedWorkPackages}/{totalWorkPackages} work packages completed
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2 mb-3" />
              <div className="flex items-center space-x-6 text-xs">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3 text-green-600" />
                  <span>{completedWorkPackages} Completed</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileText className="w-3 h-3 text-blue-600" />
                  <span>{draftWorkPackages} In Progress</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-gray-500" />
                  <span>{totalWorkPackages - completedWorkPackages - draftWorkPackages} Not Started</span>
                </div>
              </div>
              
              {/* Submission section */}
              {totalWorkPackages > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      {canSubmitProposal ? (
                        <span className="text-green-600 font-medium">
                          ✓ All work packages ready for submission
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          Mark all work packages as "Final" to submit proposal
                        </span>
                      )}
                    </div>
                    <Button
                      onClick={handleOverallSubmission}
                      disabled={!canSubmitProposal || saving}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {saving ? 'Submitting...' : 'Submit Complete Proposal'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {!templateData ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="space-y-4">
                <div className="text-muted-foreground">
                  Keine Phasen oder Arbeitspakete für dieses RFP verfügbar.
                </div>
                <div className="text-sm text-muted-foreground">
                  Das RFP-Board konnte nicht vollständig geladen werden. Bitte kontaktieren Sie den Support.
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <TemplateWorkflowBoard
              templateId={`external-${rfpId}-${anbieterId}`}
              templateData={templateData}
              onSave={handleTemplateSave}
              readOnly={false}
              externalMode={true}
              externalSubmissions={submissions}
              onExternalSubmissionSave={handleExternalSubmissionSave}
              onWorkPackageEdit={handleWorkPackageEdit}
              rfpInvitationId={rfpId}
              externalUserId={externalUser?.id}
            />
            
            {/* External Work Package Drawer */}
            <ExternalWorkPackageDrawer
              open={isExternalDrawerOpen}
              onClose={() => {
                setIsExternalDrawerOpen(false);
                setSelectedWorkPackage(null);
              }}
              workPackage={selectedWorkPackage}
              submission={selectedWorkPackage ? submissions[selectedWorkPackage.id] || null : null}
              onPricingChange={handlePricingChange}
              onSave={handleDrawerSave}
              saving={saving}
            />
            
            {/* DEBUG: Log what we're passing to the drawer */}
            {console.log('🔍 [PARENT_RENDER] Props being passed to ExternalWorkPackageDrawer:', {
              isExternalDrawerOpen,
              selectedWorkPackageId: selectedWorkPackage?.id,
              hasHandlePricingChange: !!handlePricingChange,
              handlePricingChangeType: typeof handlePricingChange,
              hasHandleDrawerSave: !!handleDrawerSave,
              saving,
              timestamp: new Date().toISOString()
            })}
          </>
        )}
      </main>
    </div>
  );
}