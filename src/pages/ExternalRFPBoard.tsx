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

interface WorkPackage {
  id: string;
  title: string;
  description: string;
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

    switch (workPackage.pricing_type) {
      case 'aufwand':
        return (
          <div className="space-y-4">
            <h4 className="font-medium">Hourly Rates</h4>
            {['Partner', 'Senior Associate', 'Associate', 'Junior'].map((role) => (
              <div key={role} className="flex items-center space-x-2">
                <Label className="w-32">{role}:</Label>
                <Input
                  type="number"
                  placeholder="Rate per hour"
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
            <Label>Fixed Price</Label>
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                placeholder="Total fixed price"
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
              <Label>Estimated Hours by Role</Label>
              {['Partner', 'Senior Associate', 'Associate', 'Junior'].map((role) => (
                <div key={role} className="flex items-center space-x-2">
                  <Label className="w-32">{role}:</Label>
                  <Input
                    type="number"
                    placeholder="Hours"
                    value={pricingData[`hours_${role.toLowerCase().replace(' ', '_')}`] || ''}
                    onChange={(e) => handlePricingChange(workPackage.id, `hours_${role.toLowerCase().replace(' ', '_')}`, e.target.value)}
                  />
                  <span className="text-sm text-muted-foreground">hrs @</span>
                  <Input
                    type="number"
                    placeholder="Rate"
                    value={pricingData[`rate_${role.toLowerCase().replace(' ', '_')}`] || ''}
                    onChange={(e) => handlePricingChange(workPackage.id, `rate_${role.toLowerCase().replace(' ', '_')}`, e.target.value)}
                  />
                  <Euro className="w-4 h-4" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label>Cap Amount</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  placeholder="Maximum amount"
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading RFP details...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => navigate('/external/dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl font-bold">RFP Proposal Board</h1>
            <p className="text-muted-foreground">
              {invitation?.invitation_title || 'Request for Proposal'}
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6">
          {/* Display work packages organized by phases in kanban format */}
          {(phasesData || []).map((phase) => {
            const phaseWorkPackages = phase.work_packages || [];
            
            return (
              <Card key={phase.id} className="border-l-4" style={{ borderLeftColor: `hsl(${200 + phase.position * 40}, 60%, 50%)` }}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: `hsl(${200 + phase.position * 40}, 60%, 50%)` }}
                    />
                    <span>{phase.name}</span>
                    <Badge variant="outline">{phaseWorkPackages.length} Work Packages</Badge>
                  </CardTitle>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-6">
                    {phaseWorkPackages.map((workPackage: any) => {
                      const submission = submissions[workPackage.id];
                      const isSubmitted = submission?.status === 'final';
                      
                      return (
                        <Card key={workPackage.id} className={`${isSubmitted ? 'ring-2 ring-primary' : ''} border`}>
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle className="text-lg flex items-center space-x-2">
                                  <span>{workPackage.title}</span>
                                  <Badge variant="outline">{workPackage.pricing_type || 'Standard'}</Badge>
                                </CardTitle>
                                <CardDescription>{workPackage.description}</CardDescription>
                              </div>
                              {isSubmitted && (
                                <Badge variant="default">Submitted</Badge>
                              )}
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-6">
                            {workPackage.in_scope && workPackage.in_scope.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">In Scope:</h4>
                                <ul className="list-disc list-inside text-sm space-y-1">
                                  {workPackage.in_scope.map((item: string, idx: number) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {workPackage.out_of_scope && workPackage.out_of_scope.length > 0 && (
                              <div>
                                <h4 className="font-medium mb-2">Out of Scope:</h4>
                                <ul className="list-disc list-inside text-sm space-y-1">
                                  {workPackage.out_of_scope.map((item: string, idx: number) => (
                                    <li key={idx}>{item}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {workPackage.deadline && (
                              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4" />
                                <span>Deadline: {new Date(workPackage.deadline).toLocaleDateString()}</span>
                              </div>
                            )}

                            <div className="border-t pt-4">
                              <h4 className="font-medium mb-4">Your Pricing Proposal</h4>
                              {renderPricingFields(workPackage)}
                            </div>

                            <div className="space-y-2">
                              <Label>Comments (Optional)</Label>
                              <Textarea
                                placeholder="Add any comments or clarifications..."
                                value={submissions[workPackage.id]?.pricing_data?.comments || ''}
                                onChange={(e) => handlePricingChange(workPackage.id, 'comments', e.target.value)}
                                disabled={isSubmitted}
                              />
                            </div>

                            <div className="flex space-x-2 pt-4">
                              <Button
                                variant="outline"
                                onClick={() => handleSaveSubmission(workPackage.id, false)}
                                disabled={saving || isSubmitted}
                              >
                                <Save className="w-4 h-4 mr-2" />
                                Save Draft
                              </Button>
                              
                              <Button
                                onClick={() => handleSaveSubmission(workPackage.id, true)}
                                disabled={saving || isSubmitted}
                              >
                                <Send className="w-4 h-4 mr-2" />
                                Submit Final
                              </Button>
                            </div>
                            
                            {submission?.submitted_at && (
                              <p className="text-xs text-muted-foreground">
                                Submitted: {new Date(submission.submitted_at).toLocaleString()}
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
      </main>
    </div>
  );
}