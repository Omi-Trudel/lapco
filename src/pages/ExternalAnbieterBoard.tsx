import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Send, Euro, Clock, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface WorkPackageTemplate {
  id: string;
  title: string;
  description: string;
  fee_model?: string; // Legacy field
  pricing_type?: string; // New field
  in_scope: string[];
  out_of_scope: string[];
  assumptions?: string[];
  bucket_id?: string; // Legacy field
  phase_id?: string; // New field
  phase_name?: string;
  pricing_details?: any;
  total_amount?: number;
  cap_amount?: number;
  annahme?: string;
  deadline?: string;
  status?: string;
  pricing?: string;
  currency?: string;
  external_comments?: string;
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

      // Load existing submissions for this anbieter
      if (externalUser && boardData.board_data) {
        const boardDataParsed = typeof boardData.board_data === 'string' 
          ? JSON.parse(boardData.board_data) 
          : boardData.board_data;
        
        const workPackageIds = Array.isArray(boardDataParsed?.work_packages) 
          ? boardDataParsed.work_packages.map((wp: any) => wp.id)
          : [];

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

  const handlePricingChange = (workPackageId: string, field: string, value: string | string[]) => {
    setSubmissions(prev => ({
      ...prev,
      [workPackageId]: {
        ...prev[workPackageId],
        work_package_id: workPackageId,
        pricing_data: {
          ...prev[workPackageId]?.pricing_data,
          [field]: value
        },
        assumptions: prev[workPackageId]?.assumptions || [],
        status: prev[workPackageId]?.status || 'draft'
      }
    }));
  };

  const handleAssumptionChange = (workPackageId: string, assumptions: string[]) => {
    setSubmissions(prev => ({
      ...prev,
      [workPackageId]: {
        ...prev[workPackageId],
        work_package_id: workPackageId,
        pricing_data: {
          ...prev[workPackageId]?.pricing_data,
          assumptions
        },
        assumptions,
        status: prev[workPackageId]?.status || 'draft'
      }
    }));
  };

  const handleSaveSubmission = async (workPackageId: string, isFinal = false) => {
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

      const submission = submissions[workPackageId];
      const submissionData = {
        work_package_id: workPackageId,
        external_user_id: externalUser.id,
        rfp_invitation_id: invitationData.id,
        pricing_data: submission?.pricing_data || {},
        status: isFinal ? 'final' : 'draft',
        ...(isFinal && { submitted_at: new Date().toISOString() })
      };

      const { error } = await supabase
        .from('external_work_package_submissions')
        .upsert(submissionData, {
          onConflict: 'work_package_id,external_user_id'
        });

      if (error) throw error;

      toast({
        title: isFinal ? "Angebot eingereicht" : "Entwurf gespeichert",
        description: isFinal ? "Ihr Angebot wurde erfolgreich eingereicht" : "Ihre Änderungen wurden gespeichert",
      });

      await loadAnbieterBoard(); // Reload to get updated data
    } catch (error) {
      console.error('Error saving submission:', error);
      toast({
        title: "Fehler",
        description: "Speichern fehlgeschlagen",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderPricingFields = (workPackage: WorkPackageTemplate) => {
    const submission = submissions[workPackage.id];
    const pricingData = submission?.pricing_data || {};

    switch (workPackage.pricing_type || workPackage.fee_model) {
      case 'aufwand':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Stundensätze</h4>
            {['Partner', 'Senior Associate', 'Associate', 'Junior'].map((role) => (
              <div key={role} className="flex items-center space-x-2">
                <Label className="w-32">{role}:</Label>
                <Input
                  type="number"
                  placeholder="Stundensatz"
                  value={pricingData[`rate_${role.toLowerCase().replace(' ', '_')}`] || ''}
                  onChange={(e) => handlePricingChange(workPackage.id, `rate_${role.toLowerCase().replace(' ', '_')}`, e.target.value)}
                />
                <Euro className="w-4 h-4" />
              </div>
            ))}
          </div>
        );
      
      case 'festpreis':
        return (
          <div className="space-y-2">
            <Label>Festpreis</Label>
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                placeholder="Gesamtpreis"
                value={pricingData.fixed_price || ''}
                onChange={(e) => handlePricingChange(workPackage.id, 'fixed_price', e.target.value)}
              />
              <Euro className="w-4 h-4" />
            </div>
          </div>
        );
      
      case 'cap':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Geschätzte Stunden nach Rolle</Label>
              {['Partner', 'Senior Associate', 'Associate', 'Junior'].map((role) => (
                <div key={role} className="flex items-center space-x-2">
                  <Label className="w-32">{role}:</Label>
                  <Input
                    type="number"
                    placeholder="Stunden"
                    value={pricingData[`hours_${role.toLowerCase().replace(' ', '_')}`] || ''}
                    onChange={(e) => handlePricingChange(workPackage.id, `hours_${role.toLowerCase().replace(' ', '_')}`, e.target.value)}
                  />
                  <span className="text-sm text-muted-foreground">Std. à</span>
                  <Input
                    type="number"
                    placeholder="Satz"
                    value={pricingData[`rate_${role.toLowerCase().replace(' ', '_')}`] || ''}
                    onChange={(e) => handlePricingChange(workPackage.id, `rate_${role.toLowerCase().replace(' ', '_')}`, e.target.value)}
                  />
                  <Euro className="w-4 h-4" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label>Cap-Betrag</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  placeholder="Maximalbetrag"
                  value={pricingData.cap_amount || ''}
                  onChange={(e) => handlePricingChange(workPackage.id, 'cap_amount', e.target.value)}
                />
                <Euro className="w-4 h-4" />
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  const renderAssumptionsField = (workPackage: WorkPackageTemplate) => {
    const submission = submissions[workPackage.id];
    const assumptions = submission?.assumptions || workPackage.assumptions || [];

    return (
      <div className="space-y-2">
        <Label>Annahmen (editierbar)</Label>
        <Textarea
          placeholder="Ihre Annahmen für dieses Arbeitspaket..."
          value={assumptions.join('\n')}
          onChange={(e) => {
            const newAssumptions = e.target.value.split('\n').filter(a => a.trim());
            handleAssumptionChange(workPackage.id, newAssumptions);
          }}
          rows={4}
        />
      </div>
    );
  };

  const getWorkPackagesByPhase = (phaseId: string) => {
    if (!anbieterBoard?.board_data?.work_packages) return [];
    return anbieterBoard.board_data.work_packages.filter((wp: any) => wp.phase_id === phaseId) || [];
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
        {(!anbieterBoard.board_data?.phases || anbieterBoard.board_data.phases.length === 0) ? (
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
          <div className="grid gap-6">
            {(anbieterBoard.board_data?.phases || []).map((phase: any) => {
            const workPackages = getWorkPackagesByPhase(phase.id);
            
            return (
              <Card key={phase.id} className="border-l-4" style={{ borderLeftColor: phase.color }}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: phase.color }}
                    />
                     <span>{phase.name}</span>
                     <Badge variant="outline">{workPackages.length} Arbeitspakete</Badge>
                  </CardTitle>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-6">
                    {workPackages.map((workPackage) => {
                      const submission = submissions[workPackage.id];
                      const isSubmitted = submission?.status === 'final';
                      
                      return (
                        <Card key={workPackage.id} className={`${isSubmitted ? 'ring-2 ring-primary' : ''} border`}>
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <div>
                                 <CardTitle className="text-lg flex items-center space-x-2">
                                   <span>{workPackage.title}</span>
                                   <Badge variant="outline">{workPackage.pricing_type || workPackage.fee_model}</Badge>
                                 </CardTitle>
                                <CardDescription>{workPackage.description}</CardDescription>
                              </div>
                              {isSubmitted && (
                                <Badge variant="default">Eingereicht</Badge>
                              )}
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-6">
                            {workPackage.in_scope.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Im Leistungsumfang:</h4>
                                <ul className="list-disc list-inside text-sm space-y-1">
                                  {workPackage.in_scope.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {workPackage.out_of_scope.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Nicht im Leistungsumfang:</h4>
                                <ul className="list-disc list-inside text-sm space-y-1">
                                  {workPackage.out_of_scope.map((item, idx) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <div className="border-t pt-4">
                              <h4 className="font-medium mb-4">Ihr Preisangebot</h4>
                              {renderPricingFields(workPackage)}
                            </div>

                            {renderAssumptionsField(workPackage)}

                            <div className="flex space-x-2 pt-4">
                              <Button
                                variant="outline"
                                onClick={() => handleSaveSubmission(workPackage.id, false)}
                                disabled={saving || isSubmitted}
                              >
                                <Save className="w-4 h-4 mr-2" />
                                Entwurf speichern
                              </Button>
                              
                              <Button
                                onClick={() => handleSaveSubmission(workPackage.id, true)}
                                disabled={saving || isSubmitted}
                              >
                                <Send className="w-4 h-4 mr-2" />
                                Final einreichen
                              </Button>
                            </div>
                            
                            {submission?.submitted_at && (
                              <p className="text-xs text-muted-foreground">
                                Eingereicht: {format(new Date(submission.submitted_at), 'PPP p', { locale: de })}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
            })}
          </div>
        )}
      </main>
    </div>
  );
}