import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { TemplateWorkflowBoard } from '@/components/templates/TemplateWorkflowBoard';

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
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (rfpId && anbieterId && token && externalUser) {
      loadAnbieterBoard();
    }
  }, [rfpId, anbieterId, token, externalUser]);

  const loadAnbieterBoard = async () => {
    try {
      // Verify access using RFP invitation token
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('id, access_token')
        .eq('rfp_id', rfpId)
        .eq('anbieter_id', anbieterId)
        .single();

      if (invError || invitationData.access_token !== token) {
        throw new Error('Invalid access token');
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
        
        // Transform phases to buckets and work_packages to template format
        const buckets: BucketTemplate[] = (boardDataParsed.phases || []).map((phase: any, index: number) => ({
          id: phase.id,
          title: phase.name,
          position: index,
          color: phase.color || `bg-blue-100 border-blue-200`
        }));

        const workPackages: WorkPackageTemplate[] = (boardDataParsed.work_packages || []).map((wp: any) => ({
          id: wp.id,
          title: wp.title,
          description: wp.description,
          fee_model: wp.fee_model || wp.pricing_type || "Aufwand",
          bucket_id: wp.phase_id || wp.bucket_id,
          phase_id: wp.phase_id,
          position: wp.position || 0,
          in_scope: wp.in_scope || [],
          out_of_scope: wp.out_of_scope || [],
          assumptions: wp.assumptions || (Array.isArray(wp.annahme) ? wp.annahme.join('\n') : wp.annahme || ''),
          pricing_details: wp.pricing_details || {
            currency: 'EUR',
            hourly_rates: {},
            total_amount: null,
            cap_amount: null
          }
        }));

        setTemplateData({ buckets, workPackages });

        // Load existing submissions for this anbieter
        if (externalUser) {
          const workPackageIds = workPackages.map(wp => wp.id);
          
          if (workPackageIds.length > 0) {
            const { data: submissionsData, error: submissionsError } = await supabase
              .from('external_work_package_submissions')
              .select('*')
              .eq('external_user_id', externalUser.id)
              .eq('rfp_invitation_id', invitationData.id)
              .in('work_package_id', workPackageIds);

            if (submissionsError) throw submissionsError;

            const submissionsMap: Record<string, AnbieterSubmission> = {};
            submissionsData?.forEach((sub) => {
              submissionsMap[sub.work_package_id] = {
                work_package_id: sub.work_package_id,
                pricing_data: sub.pricing_data,
                assumptions: (sub.pricing_data as any)?.assumptions || [],
                status: sub.status,
                submitted_at: sub.submitted_at
              };
            });
            setSubmissions(submissionsMap);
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

  // Handle external submission saves
  const handleExternalSubmissionSave = async (workPackageId: string, submissionData: any, isFinal = false) => {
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

      const dataToSave = {
        work_package_id: workPackageId,
        external_user_id: externalUser.id,
        rfp_invitation_id: invitationData.id,
        pricing_data: submissionData.pricing_data || {},
        status: isFinal ? 'final' : 'draft',
        ...(isFinal && { submitted_at: new Date().toISOString() })
      };

      const { error } = await supabase
        .from('external_work_package_submissions')
        .upsert(dataToSave, {
          onConflict: 'work_package_id,external_user_id'
        });

      if (error) throw error;

      // Update local submissions state
      setSubmissions(prev => ({
        ...prev,
        [workPackageId]: {
          work_package_id: workPackageId,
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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center space-x-4">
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
          <TemplateWorkflowBoard
            templateId={`external-${rfpId}-${anbieterId}`}
            templateData={templateData}
            onSave={handleTemplateSave}
            readOnly={false}
            externalMode={true}
            externalSubmissions={submissions}
            onExternalSubmissionSave={handleExternalSubmissionSave}
            rfpInvitationId={rfpId}
            externalUserId={externalUser?.id}
          />
        )}
      </main>
    </div>
  );
}