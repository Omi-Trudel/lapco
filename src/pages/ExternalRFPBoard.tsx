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
import { ArrowLeft, Save, Send, Euro, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';

interface WorkPackage {
  id: string;
  title: string;
  description: string;
  annahme?: string;
  pricing: string;
  pricing_type: string;
  pricing_details: any;
  total_amount: number;
  cap_amount: number;
  in_scope: string[];
  out_of_scope: string[];
  external_comments: string;
  deadline: string;
  phase: {
    id: string;
    name: string;
  };
}

interface ExternalSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  status: string;
  submitted_at: string;
}

export default function ExternalRFPBoard() {
  const { rfpId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { externalUser } = useExternalAuth();
  const { toast } = useToast();
  
  const [workPackages, setWorkPackages] = useState<WorkPackage[]>([]);
  const [phasesData, setPhasesData] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, ExternalSubmission>>({});
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (rfpId && token && externalUser) {
      loadRFPData();
    }
  }, [rfpId, token, externalUser]);

  const loadRFPData = async () => {
    try {
      // Verify access token and load invitation
      const { data: invitationData, error: invError } = await supabase
        .from('rfp_invitations')
        .select('*')
        .eq('rfp_id', rfpId)
        .eq('access_token', token)
        .single();

      if (invError) throw invError;
      setInvitation(invitationData);

      // Load work packages for the RFP's mandate
      const { data: rfpData, error: rfpError } = await supabase
        .from('rfps')
        .select('mandate_id')
        .eq('id', rfpId)
        .single();

      if (rfpError) throw rfpError;

      // First get phases with their work packages in the correct order
      const { data: phasesData, error: phasesError } = await supabase
        .from('phases')
        .select(`
          *,
          work_packages(*)
        `)
        .eq('mandate_id', rfpData.mandate_id)
        .order('position', { ascending: true });

      if (phasesError) throw phasesError;

      setPhasesData(phasesData || []);
      
      // Flatten work packages from phases
      const packagesData = phasesData?.flatMap(phase => 
        phase.work_packages?.map(wp => ({
          ...wp,
          phases: phase
        })) || []
      ) || [];

      // packagesData is ready, no error check needed since phasesError was already checked

      // Transform the data to match our interface
      const transformedPackages = packagesData?.map(pkg => ({
        ...pkg,
        phase: pkg.phases
      })) || [];

      setWorkPackages(transformedPackages);

      // Load existing submissions
      if (externalUser) {
        const { data: submissionsData, error: submissionsError } = await supabase
          .from('external_work_package_submissions')
          .select('*')
          .eq('external_user_id', externalUser.id)
          .eq('rfp_invitation_id', invitationData.id);

        if (submissionsError) throw submissionsError;

        const submissionsMap = {};
        submissionsData?.forEach((sub) => {
          submissionsMap[sub.work_package_id] = sub;
        });
        setSubmissions(submissionsMap);
      }
    } catch (error) {
      console.error('Error loading RFP data:', error);
      toast({
        title: "Error",
        description: "Failed to load RFP data",
        variant: "destructive",
      });
      navigate('/external/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handlePricingChange = (workPackageId: string, field: string, value: string) => {
    setSubmissions(prev => ({
      ...prev,
      [workPackageId]: {
        ...prev[workPackageId],
        pricing_data: {
          ...prev[workPackageId]?.pricing_data,
          [field]: value
        }
      }
    }));
  };

  const handleSaveSubmission = async (workPackageId: string, isFinal = false) => {
    if (!externalUser || !invitation) return;
    
    setSaving(true);
    try {
      const submissionData = {
        work_package_id: workPackageId,
        external_user_id: externalUser.id,
        rfp_invitation_id: invitation.id,
        pricing_data: submissions[workPackageId]?.pricing_data || {},
        status: isFinal ? 'final' : 'draft',
        ...(isFinal && { submitted_at: new Date().toISOString() })
      };

      const { error } = await supabase
        .from('external_work_package_submissions')
        .upsert(submissionData);

      if (error) throw error;

      toast({
        title: isFinal ? "Submission finalized" : "Draft saved",
        description: isFinal ? "Your proposal has been submitted" : "Your changes have been saved",
      });

      await loadRFPData(); // Reload to get updated data
    } catch (error) {
      console.error('Error saving submission:', error);
      toast({
        title: "Error",
        description: "Failed to save submission",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderPricingFields = (workPackage: WorkPackage) => {
    const submission = submissions[workPackage.id];
    const pricingData = submission?.pricing_data || {};

    // Exact seniority levels from original mandate board
    const seniorityLevels = [
      { key: 'equity_partner', label: 'Equity Partner' },
      { key: 'partner', label: 'Partner' },
      { key: 'associate_8', label: 'Associate 8' },
      { key: 'associate_7', label: 'Associate 7' },
      { key: 'associate_6', label: 'Associate 6' },
      { key: 'associate_5', label: 'Associate 5' },
      { key: 'associate_4', label: 'Associate 4' },
      { key: 'associate_3', label: 'Associate 3' },
      { key: 'associate_2', label: 'Associate 2' },
      { key: 'associate_1', label: 'Associate 1' },
    ];

    switch (workPackage.pricing_type) {
      case 'aufwand':
        return (
          <div className="space-y-2">
            {seniorityLevels.map((level) => (
              <div key={level.key} className="flex items-center space-x-1">
                <Label className="text-xs w-20 flex-shrink-0">{level.label}:</Label>
                <Input
                  type="number"
                  placeholder="Rate"
                  className="text-xs h-7"
                  value={pricingData[`rate_${level.key}`] || ''}
                  onChange={(e) => handlePricingChange(workPackage.id, `rate_${level.key}`, e.target.value)}
                />
                <Euro className="w-3 h-3" />
              </div>
            ))}
          </div>
        );
      
      case 'festpreis':
        return (
          <div className="space-y-1">
            <Label className="text-xs">Fixed Price</Label>
            <div className="flex items-center space-x-1">
              <Input
                type="number"
                placeholder="Total price"
                className="text-xs h-7"
                value={pricingData.fixed_price || ''}
                onChange={(e) => handlePricingChange(workPackage.id, 'fixed_price', e.target.value)}
              />
              <Euro className="w-3 h-3" />
            </div>
          </div>
        );
      
      case 'cap':
        return (
          <div className="space-y-2">
            {seniorityLevels.map((level) => (
              <div key={level.key} className="flex items-center space-x-1">
                <Label className="text-xs w-20 flex-shrink-0">{level.label}:</Label>
                <Input
                  type="number"
                  placeholder="Hrs"
                  className="text-xs h-7 w-12"
                  value={pricingData[`hours_${level.key}`] || ''}
                  onChange={(e) => handlePricingChange(workPackage.id, `hours_${level.key}`, e.target.value)}
                />
                <span className="text-xs">@</span>
                <Input
                  type="number"
                  placeholder="Rate"
                  className="text-xs h-7"
                  value={pricingData[`rate_${level.key}`] || ''}
                  onChange={(e) => handlePricingChange(workPackage.id, `rate_${level.key}`, e.target.value)}
                />
                <Euro className="w-3 h-3" />
              </div>
            ))}
            <div className="space-y-1">
              <Label className="text-xs">Cap Amount</Label>
              <div className="flex items-center space-x-1">
                <Input
                  type="number"
                  placeholder="Max amount"
                  className="text-xs h-7"
                  value={pricingData.cap_amount || ''}
                  onChange={(e) => handlePricingChange(workPackage.id, 'cap_amount', e.target.value)}
                />
                <Euro className="w-3 h-3" />
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading RFP details...</div>
      </div>
    );
  }

  const phaseLabels: Record<string, string> = {
    preparation: "Vorbereitung",
    due_diligence: "Due Diligence", 
    negotiation: "Verhandlung",
    signing: "Signing",
    closing: "Closing",
    post_closing: "Post-Closing"
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1">
          <div className="border-b bg-white">
            <div className="flex items-center justify-between p-6">
              <div className="flex items-center space-x-4">
                <Button variant="outline" size="sm" onClick={() => navigate('/external/dashboard')}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-legal-gray">RFP Proposal Board</h1>
                  <p className="text-muted-foreground">
                    {invitation?.invitation_title || 'Request for Proposal'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            {/* Horizontal Phase Layout - matching internal mandate board */}
            <div className="flex gap-6 overflow-x-auto pb-4">
              {(phasesData || []).map((phase) => {
                const phaseWorkPackages = phase.work_packages || [];
                
                return (
                  <div key={phase.id} className="flex-shrink-0 w-80">
                    <Card className="h-full">
                      <CardHeader className="pb-4">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg text-legal-gray">
                            {phaseLabels[phase.name] || phase.name}
                          </CardTitle>
                          <Badge variant="outline">
                            {phaseWorkPackages.length} Packages
                          </Badge>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                        {phaseWorkPackages.map((workPackage: any) => {
                          const submission = submissions[workPackage.id];
                          const isSubmitted = submission?.status === 'final';
                          
                          return (
                            <Card 
                              key={workPackage.id} 
                              className={`cursor-pointer transition-all hover:shadow-elevated ${
                                isSubmitted ? 'ring-2 ring-primary' : ''
                              }`}
                            >
                              <CardContent className="p-4">
                                <div className="space-y-3">
                                  <div className="flex items-start justify-between">
                                    <h5 className="font-medium text-sm text-legal-gray line-clamp-2">
                                      {workPackage.title}
                                    </h5>
                                    {isSubmitted && (
                                      <Badge variant="default" className="text-xs">Submitted</Badge>
                                    )}
                                  </div>
                                  
                                  {/* Beschreibung */}
                                  <div className="space-y-1">
                                    <Label className="text-xs font-medium">Beschreibung</Label>
                                    <p className="text-xs text-muted-foreground bg-muted/30 p-2 rounded border min-h-[24px]">
                                      {workPackage.description || '-'}
                                    </p>
                                  </div>

                                  {/* Annahme */}
                                  <div className="space-y-1">
                                    <Label className="text-xs font-medium">Annahme</Label>
                                    <p className="text-xs text-muted-foreground bg-muted/30 p-2 rounded border min-h-[24px]">
                                      {workPackage.annahme || '-'}
                                    </p>
                                  </div>

                                  {/* In Scope */}
                                  <div className="space-y-1">
                                    <Label className="text-xs font-medium">In Scope</Label>
                                    <div className="bg-muted/30 p-2 rounded border min-h-[24px]">
                                      {workPackage.in_scope && workPackage.in_scope.length > 0 ? (
                                        <ul className="list-disc list-inside text-xs text-muted-foreground space-y-0.5">
                                          {workPackage.in_scope.map((item: string, idx: number) => (
                                            <li key={idx}>{item}</li>
                                          ))}
                                        </ul>
                                      ) : (
                                        <span className="text-xs text-muted-foreground">-</span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Out of Scope */}
                                  <div className="space-y-1">
                                    <Label className="text-xs font-medium">Out of Scope</Label>
                                    <div className="bg-muted/30 p-2 rounded border min-h-[24px]">
                                      {workPackage.out_of_scope && workPackage.out_of_scope.length > 0 ? (
                                        <ul className="list-disc list-inside text-xs text-muted-foreground space-y-0.5">
                                          {workPackage.out_of_scope.map((item: string, idx: number) => (
                                            <li key={idx}>{item}</li>
                                          ))}
                                        </ul>
                                      ) : (
                                        <span className="text-xs text-muted-foreground">-</span>
                                      )}
                                    </div>
                                  </div>

                                  {workPackage.pricing_type && (
                                    <Badge variant="outline" className="text-xs">
                                      <Euro className="w-3 h-3 mr-1" />
                                      {workPackage.pricing_type}
                                    </Badge>
                                  )}

                                  {workPackage.deadline && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                      <Calendar className="w-3 h-3" />
                                      <span>{new Date(workPackage.deadline).toLocaleDateString()}</span>
                                    </div>
                                  )}

                                  {/* Compact pricing inputs */}
                                  <div className="border-t pt-3 space-y-2">
                                    <h6 className="text-xs font-medium">Pricing Proposal</h6>
                                    {renderPricingFields(workPackage)}
                                  </div>

                                  <div className="space-y-2">
                                    <Label className="text-xs">Comments</Label>
                                    <Textarea
                                      className="text-xs"
                                      placeholder="Add comments..."
                                      value={submissions[workPackage.id]?.pricing_data?.comments || ''}
                                      onChange={(e) => handlePricingChange(workPackage.id, 'comments', e.target.value)}
                                      disabled={isSubmitted}
                                      rows={2}
                                    />
                                  </div>

                                  <div className="flex space-x-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleSaveSubmission(workPackage.id, false)}
                                      disabled={saving || isSubmitted}
                                      className="flex-1"
                                    >
                                      <Save className="w-3 h-3 mr-1" />
                                      Save
                                    </Button>
                                    
                                    <Button
                                      size="sm"
                                      onClick={() => handleSaveSubmission(workPackage.id, true)}
                                      disabled={saving || isSubmitted}
                                      className="flex-1"
                                    >
                                      <Send className="w-3 h-3 mr-1" />
                                      Submit
                                    </Button>
                                  </div>
                                  
                                  {submission?.submitted_at && (
                                    <p className="text-xs text-muted-foreground">
                                      Submitted: {new Date(submission.submitted_at).toLocaleString()}
                                    </p>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}