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
import { TemplateWorkflowBoard } from '@/components/templates/TemplateWorkflowBoard';
import { ExternalWorkPackageDrawer } from '@/components/external/ExternalWorkPackageDrawer';
import { isValidUUID, convertToValidUUID } from '@/utils/validateAndRepairBoardIds';

interface WorkPackageTemplate {
  id: string;
  title: string;
  description: string;
  fee_model: "Aufwand" | "Festpreis" | "Cap";
  bucket_id: string;
  phase_id?: string;
  position: number;
  in_scope: string[];
  out_of_scope: string[];
  assumptions: string;
  pricing_details?: {
    currency: string;
    hourly_rates: Record<string, number>;
    total_amount: number | null;
    cap_amount: number | null;
  };
}

interface BucketTemplate {
  id: string;
  title: string;
  position: number;
  color: string;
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

interface AnbieterSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  assumptions: string[];
  status: string;
  submitted_at?: string;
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
  const [templateData, setTemplateData] = useState<{
    buckets: BucketTemplate[];
    workPackages: WorkPackageTemplate[];
  } | null>(null);
  
  // External drawer states
  const [selectedWorkPackage, setSelectedWorkPackage] = useState<WorkPackageTemplate | null>(null);
  const [isExternalDrawerOpen, setIsExternalDrawerOpen] = useState(false);
  const [autoSaveTimer, setAutoSaveTimer] = useState<NodeJS.Timeout | null>(null);
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (rfpId && anbieterId && token && externalUser) {
      loadAnbieterBoard();
    }
  }, [rfpId, anbieterId, token, externalUser]);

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
      
      console.log('Loaded anbieter board data:', boardData);
      setAnbieterBoard(boardData);

      // Transform board data for TemplateWorkflowBoard
      if (boardData.board_data) {
        const boardDataParsed = typeof boardData.board_data === 'string' 
          ? JSON.parse(boardData.board_data) 
          : boardData.board_data;
        
        // Enhanced transform for complete matter template fidelity
        console.log('External board board_data structure:', boardDataParsed);
        
        const buckets: BucketTemplate[] = (boardDataParsed.phases || []).map((phase: any, index: number) => ({
          id: phase.id,
          title: phase.name || phase.title,
          position: phase.position || index,
          color: phase.color || `bg-blue-100 border-blue-200`,
          description: phase.description,
          assumptions: phase.assumptions,
          in_scope: phase.in_scope || [],
          out_scope: phase.out_scope || []
        }));

        const workPackages: WorkPackageTemplate[] = (boardDataParsed.work_packages || []).map((wp: any) => ({
          id: wp.id,
          title: wp.title,
          description: wp.description || wp.desc,
          fee_model: wp.pricing || wp.pricing_type || wp.fee_model || "Aufwand",
          bucket_id: wp.phase_id || wp.bucket_id,
          phase_id: wp.phase_id,
          position: wp.position || 0,
          in_scope: wp.in_scope || [],
          out_of_scope: wp.out_of_scope || [],
          assumptions: wp.annahme || wp.assumptions || '',
          deadline: wp.deadline,
          status: wp.status || 'open',
          currency: wp.currency,
          external_comments: wp.external_comments,
          owner_id: wp.owner_id,
          total_amount: wp.total_amount,
          cap_amount: wp.cap_amount,
          pricing_details: wp.pricing_details || {
            currency: wp.currency || 'EUR',
            hourly_rates: {},
            fixed_fee: wp.total_amount || null,
            cap_amount: wp.cap_amount || null
          },
          // Preserve all original data for complete fidelity
          originalData: wp
        }));

        setTemplateData({ buckets, workPackages });

        // Load existing submissions for this anbieter
        if (externalUser) {
          const workPackageIds = workPackages.map(wp => wp.id);
          // Also try to match by original template ID in case of legacy data
          const originalTemplateIds = workPackages
            .map(wp => (wp as any).original_template_id)
            .filter(Boolean);
          const allPossibleIds = [...workPackageIds, ...originalTemplateIds];
          
          if (allPossibleIds.length > 0) {
            // Filter out non-UUID values to prevent database errors
            const validUuids = allPossibleIds.filter(id => {
              // Check if it's a valid UUID format (36 chars with hyphens in right places)
              return id && typeof id === 'string' && 
                     /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
            });
            
            if (validUuids.length === 0) {
              console.warn('No valid UUIDs found for work packages:', allPossibleIds);
              setSubmissions({});
            } else {
              const { data: submissionsData, error: submissionsError } = await supabase
                .from('external_work_package_submissions')
                .select('*')
                .eq('external_user_id', externalUser.id)
                .eq('rfp_invitation_id', invitationData.id)
                .in('work_package_id', validUuids);

              if (submissionsError) {
                console.error('Error loading submissions:', submissionsError);
                setSubmissions({});
              } else {
                const submissionsMap: Record<string, AnbieterSubmission> = {};
                submissionsData?.forEach((sub) => {
                  // Map submission to current work package ID (might be different from stored ID)
                  const currentWorkPackage = workPackages.find(wp => 
                    wp.id === sub.work_package_id || (wp as any).original_template_id === sub.work_package_id
                  );
                  
                  if (currentWorkPackage) {
                    submissionsMap[currentWorkPackage.id] = {
                      id: sub.id,
                      work_package_id: currentWorkPackage.id,
                      pricing_data: sub.pricing_data,
                      assumptions: (sub.pricing_data as any)?.assumptions || [],
                      status: sub.status,
                      submitted_at: sub.submitted_at
                    };
                  }
                });
                setSubmissions(submissionsMap);
              }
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

  // Handle work package editing with ExternalWorkPackageDrawer
  const handleWorkPackageEdit = (workPackage: WorkPackageTemplate) => {
    setSelectedWorkPackage(workPackage);
    setIsExternalDrawerOpen(true);
  };

  // Handle pricing changes in the drawer with auto-save
  const handlePricingChange = (workPackageId: string, field: string, value: string) => {
    setSubmissions(prev => {
      const currentSubmission = prev[workPackageId] || {
        id: `temp-${workPackageId}`,
        work_package_id: workPackageId,
        pricing_data: {},
        assumptions: [],
        status: 'draft'
      };
      
      return {
        ...prev,
        [workPackageId]: {
          ...currentSubmission,
          pricing_data: {
            ...currentSubmission.pricing_data,
            [field]: value
          }
        }
      };
    });

    // Auto-save after 2 seconds of inactivity
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
    }
    
    const timer = setTimeout(async () => {
      try {
        const submission = submissions[workPackageId];
        if (submission) {
          await handleExternalSubmissionSave(workPackageId, submission, false);
        }
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, 2000);
    
    setAutoSaveTimer(timer);
  };

  // Handle save from drawer
  const handleDrawerSave = async (workPackageId: string, isFinal: boolean) => {
    const submission = submissions[workPackageId];
    if (!submission) return;
    
    await handleExternalSubmissionSave(workPackageId, submission, isFinal);
    setIsExternalDrawerOpen(false);
  };

  // Handle external submission saves
  const handleExternalSubmissionSave = async (workPackageId: string, submissionData: any, isFinal = false) => {
    if (!externalUser || !anbieterBoard) return;
    
    setSaving(true);
    try {
      let currentWorkPackageId = workPackageId;

      // 1) Ensure we use a valid UUID for work_package_id; if not, repair the board on-the-fly
      if (!isValidUUID(currentWorkPackageId)) {
        const newId = convertToValidUUID(currentWorkPackageId);
        try {
          const parsedBoard = typeof anbieterBoard.board_data === 'string'
            ? JSON.parse(anbieterBoard.board_data as any)
            : (anbieterBoard.board_data as any);

          if (parsedBoard?.work_packages && Array.isArray(parsedBoard.work_packages)) {
            const wpIndex = parsedBoard.work_packages.findIndex((wp: any) => wp.id === currentWorkPackageId);
            if (wpIndex !== -1) {
              const oldId = currentWorkPackageId;
              const wp = parsedBoard.work_packages[wpIndex];
              parsedBoard.work_packages[wpIndex] = {
                ...wp,
                id: newId,
                original_template_id: wp.original_template_id || oldId,
              };

              // Persist the repaired board
              const { error: boardUpdateError } = await supabase
                .from('anbieter_rfp_boards')
                .update({ board_data: parsedBoard, updated_at: new Date().toISOString() })
                .eq('id', anbieterBoard.id);

              if (boardUpdateError) {
                console.warn('Board repair update failed (continuing save anyway):', boardUpdateError);
              } else {
                // Update local state so future operations use the repaired ID
                setAnbieterBoard(prev => prev ? { ...prev, board_data: parsedBoard, updated_at: new Date().toISOString() } : prev);
                setTemplateData(prev => prev ? {
                  ...prev,
                  workPackages: prev.workPackages.map(wp => wp.id === oldId ? { ...(wp as any), id: newId, original_template_id: (wp as any).original_template_id || oldId } : wp)
                } : prev);
                setSubmissions(prev => {
                  const { [oldId]: oldSub, ...rest } = prev;
                  return oldSub ? { ...rest, [newId]: { ...oldSub, work_package_id: newId } } : prev;
                });
                setSelectedWorkPackage(prev => prev && prev.id === oldId ? { ...prev, id: newId } as any : prev);
              }

              currentWorkPackageId = newId;
            }
          }
        } catch (repairErr) {
          console.warn('On-the-fly board ID repair failed (continuing save with converted ID):', repairErr);
          currentWorkPackageId = newId;
        }
      }

      // 2) Get the correct RFP invitation ID
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError) throw invError;

      const dataToSave = {
        work_package_id: currentWorkPackageId,
        external_user_id: externalUser.id,
        rfp_invitation_id: invitationData.id,
        pricing_data: submissionData.pricing_data || {},
        status: isFinal ? 'final' : 'draft',
        ...(isFinal && { submitted_at: new Date().toISOString() })
      } as const;

      const { error } = await supabase
        .from('external_work_package_submissions')
        .upsert(dataToSave, {
          onConflict: 'work_package_id,external_user_id'
        });

      if (error) throw error;

      // Update local submissions state
      setSubmissions(prev => ({
        ...prev,
        [currentWorkPackageId]: {
          id: prev[currentWorkPackageId]?.id || `temp-${currentWorkPackageId}`,
          work_package_id: currentWorkPackageId,
          pricing_data: submissionData.pricing_data || {},
          assumptions: submissionData.assumptions || [],
          status: isFinal ? 'final' : 'draft',
          submitted_at: isFinal ? new Date().toISOString() : undefined
        }
      }));

      toast({
        title: isFinal ? "Angebot eingereicht" : "Entwurf gespeichert",
        description: isFinal ? "Ihr Angebot wurde erfolgreich eingereicht" : "Ihre Änderungen wurden gespeichert",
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
  const handleTemplateSave = async (data: { buckets: BucketTemplate[]; workPackages: WorkPackageTemplate[] }) => {
    // External mode doesn't save template structure changes
    console.log('Template save called in external mode - ignoring');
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
              workPackage={selectedWorkPackage ? {
                ...selectedWorkPackage,
                pricing_type: selectedWorkPackage.fee_model?.toLowerCase() || 'aufwand',
                phase: {
                  id: selectedWorkPackage.phase_id || '',
                  name: templateData.buckets.find(b => b.id === selectedWorkPackage.bucket_id)?.title || 'Phase'
                },
                pricing: selectedWorkPackage.fee_model || 'Aufwand',
                annahme: selectedWorkPackage.assumptions,
                external_comments: '',
                total_amount: selectedWorkPackage.pricing_details?.total_amount || 0,
                cap_amount: selectedWorkPackage.pricing_details?.cap_amount || 0,
                deadline: '',
                pricing_details: selectedWorkPackage.pricing_details || {
                  currency: 'EUR',
                  hourly_rates: {},
                  total_amount: null,
                  cap_amount: null
                }
              } : null}
              submission={selectedWorkPackage && submissions[selectedWorkPackage.id] ? {
                ...submissions[selectedWorkPackage.id],
                submitted_at: submissions[selectedWorkPackage.id].submitted_at || ''
              } : null}
              onPricingChange={handlePricingChange}
              onSave={handleDrawerSave}
              saving={saving}
            />
          </>
        )}
      </main>
    </div>
  );
}