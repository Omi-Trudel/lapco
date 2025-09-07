import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  AlertCircle, 
  FileText, 
  Clock, 
  CheckCircle, 
  Send, 
  TrendingUp,
  Calendar,
  Shield,
  AlertTriangle,
  Eye
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { RFPProgressTracker } from './RFPProgressTracker';
import { ConflictCheckModal } from './ConflictCheckModal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ExternalService } from '@/services/externalService';
import { supabase } from '@/integrations/supabase/client';
import type { RFPInvitation, ConflictCheckData } from '@/types';

export default function EnhancedExternalDashboard() {
  const [invitations, setInvitations] = useState<RFPInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [conflictCheckOpen, setConflictCheckOpen] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<RFPInvitation | null>(null);
  const [activeTab, setActiveTab] = useState('active');
  const { externalUser, signOut, user, loading: authLoading } = useExternalAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    console.log('EnhancedExternalDashboard - Auth state:', { user: !!user, externalUser: !!externalUser, authLoading });
    
    if (authLoading) return;
    if (!user) {
      navigate('/external/auth');
      return;
    }
    if (user && !externalUser) return;
    if (externalUser) {
      loadInvitations();
    }
  }, [externalUser, user, authLoading]);

  const loadInvitations = async () => {
    if (!externalUser?.anbieter?.id) return;
    
    try {
      const { data, error } = await ExternalService.getRFPInvitations(externalUser.anbieter.id);
      
      if (error) throw error;
      setInvitations(data || []);
    } catch (error) {
      console.error('Error loading invitations:', error);
      toast({
        title: "Error",
        description: "Failed to load RFP invitations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAccessRFP = async (invitation: RFPInvitation) => {
    // Check if conflict check is required and not completed
    if (invitation.conflict_check_required && !invitation.conflict_check_completed) {
      setSelectedInvitation(invitation);
      setConflictCheckOpen(true);
      return;
    }
    
    // Validate that the external user has access to this invitation's anbieter
    try {
      const { data: userAccess, error } = await supabase
        .from('external_user_anbieter')
        .select('anbieter_id')
        .eq('external_user_id', externalUser?.id)
        .eq('anbieter_id', invitation.anbieter.id);

      if (error) {
        console.error('Error verifying access:', error);
        toast({
          title: "Access Error",
          description: "Failed to verify access to this RFP. Please try again.",
          variant: "destructive",
        });
        return;
      }

      if (!userAccess || userAccess.length === 0) {
        toast({
          title: "Access Denied",
          description: "You don't have permission to access this RFP. Please contact support if you believe this is an error.",
          variant: "destructive",
        });
        return;
      }

      // Navigate to the anbieter-specific board using the invitation's anbieter_id
      navigate(`/external/anbieter-board/${invitation.rfp_id}/${invitation.anbieter.id}?token=${invitation.access_token}`);
    } catch (error) {
      console.error('Error accessing RFP:', error);
      toast({
        title: "Access Error",
        description: "Failed to access RFP board. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleConflictCheckComplete = async (conflictData: ConflictCheckData) => {
    if (!selectedInvitation) return;

    try {
      const { error } = await ExternalService.completeConflictCheck(selectedInvitation.id, conflictData);

      if (error) throw error;

      if (conflictData.hasConflictIdentified) {
        toast({
          title: "Conflict Reported",
          description: "The conflict has been reported. Please contact the client directly to resolve this matter.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Conflict Check Complete",
          description: "No conflicts identified. You can now proceed with the RFP.",
        });
        
        // Navigate to anbieter-specific board using the invitation's anbieter_id
        navigate(`/external/anbieter-board/${selectedInvitation.rfp_id}/${selectedInvitation.anbieter.id}?token=${selectedInvitation.access_token}`);
      }

      await loadInvitations();
    } catch (error) {
      console.error('Error completing conflict check:', error);
      toast({
        title: "Error",
        description: "Failed to complete conflict check",
        variant: "destructive",
      });
    }
  };

  const handleSubmitProposal = (invitation: RFPInvitation) => {
    setSelectedInvitation(invitation);
    setConfirmSubmitOpen(true);
  };

  const confirmSubmitProposal = async () => {
    if (!selectedInvitation) return;

    setSubmitting(true);
    try {
      const { error } = await ExternalService.submitProposal(selectedInvitation.id);

      if (error) throw error;

      toast({
        title: "Proposal Submitted",
        description: "Your proposal has been successfully submitted.",
      });

      await loadInvitations();
    } catch (error) {
      console.error('Error submitting proposal:', error);
      toast({
        title: "Error",
        description: "Failed to submit proposal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      setConfirmSubmitOpen(false);
      setSelectedInvitation(null);
    }
  };

  const getStatusBadge = (invitation: RFPInvitation) => {
    if (invitation.conflict_check_required && !invitation.conflict_check_completed) {
      return <Badge variant="secondary"><Shield className="w-3 h-3 mr-1" />Conflict Check Required</Badge>;
    }
    
    if (invitation.status === 'conflict_identified') {
      return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Conflict Identified</Badge>;
    }

    switch (invitation.status) {
      case 'pending':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'accessed':
        return <Badge variant="secondary"><FileText className="w-3 h-3 mr-1" />In Progress</Badge>;
      case 'submitted':
        return <Badge variant="default"><Send className="w-3 h-3 mr-1" />Submitted</Badge>;
      case 'completed':
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      default:
        return <Badge variant="outline">{invitation.status}</Badge>;
    }
  };

  const getInvitationsByStatus = (status: string) => {
    switch (status) {
      case 'active':
        return invitations.filter(inv => ['pending', 'accessed'].includes(inv.status) && inv.status !== 'conflict_identified');
      case 'conflicts':
        return invitations.filter(inv => inv.status === 'conflict_identified');
      case 'submitted':
        return invitations.filter(inv => ['submitted', 'completed'].includes(inv.status));
      default:
        return invitations;
    }
  };

  const getDeadlineStatus = (deadline?: string) => {
    if (!deadline) return null;
    
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysUntil = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil < 0) return { status: 'overdue', days: Math.abs(daysUntil), color: 'destructive' };
    if (daysUntil <= 2) return { status: 'urgent', days: daysUntil, color: 'secondary' };
    return { status: 'normal', days: daysUntil, color: 'outline' };
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (user && !externalUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Setting up your external access...</div>
      </div>
    );
  }

  const activeInvitations = getInvitationsByStatus('active');
  const conflictInvitations = getInvitationsByStatus('conflicts');
  const submittedInvitations = getInvitationsByStatus('submitted');

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-legal-gray">RFP Dashboard</h1>
                <p className="text-muted-foreground">
                  Welcome, {externalUser?.name}{externalUser?.anbieter?.name ? ` (${externalUser.anbieter.name})` : ''}
                </p>
              </div>
              <Button variant="outline" onClick={() => signOut()}>
                Sign Out
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <div className="ml-4">
                      <p className="text-sm text-muted-foreground">Active RFPs</p>
                      <p className="text-2xl font-bold">{activeInvitations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Send className="h-8 w-8 text-green-600" />
                    <div className="ml-4">
                      <p className="text-sm text-muted-foreground">Submitted</p>
                      <p className="text-2xl font-bold">{submittedInvitations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <AlertTriangle className="h-8 w-8 text-red-600" />
                    <div className="ml-4">
                      <p className="text-sm text-muted-foreground">Conflicts</p>
                      <p className="text-2xl font-bold">{conflictInvitations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                    <div className="ml-4">
                      <p className="text-sm text-muted-foreground">Success Rate</p>
                      <p className="text-2xl font-bold">
                        {invitations.length > 0 ? Math.round((submittedInvitations.length / invitations.length) * 100) : 0}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabbed Interface */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="active">
                  Active RFPs ({activeInvitations.length})
                </TabsTrigger>
                <TabsTrigger value="conflicts">
                  Conflicts ({conflictInvitations.length})
                </TabsTrigger>
                <TabsTrigger value="submitted">
                  Submitted ({submittedInvitations.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="space-y-4">
                {activeInvitations.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Active RFPs</h3>
                      <p className="text-muted-foreground">
                        You don't have any active RFP invitations at the moment.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {activeInvitations.map((invitation) => {
                      const deadlineStatus = getDeadlineStatus(invitation.einreichungsfrist);
                      
                      return (
                        <Card key={invitation.id} className="hover:shadow-lg transition-shadow">
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <CardTitle className="text-lg">
                                {invitation.invitation_title || 'RFP Proposal'}
                              </CardTitle>
                              {getStatusBadge(invitation)}
                            </div>
                            <CardDescription>
                              {invitation.invitation_description || 'Request for Proposal'}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2 text-sm text-muted-foreground mb-4">
                              <div>Law Firm: {invitation.anbieter.name}</div>
                              <div>Invited: {new Date(invitation.invited_at).toLocaleDateString()}</div>
                              <div>RFP Status: {invitation.rfps.status}</div>
                              
                              {deadlineStatus && (
                                <div className="flex items-center">
                                  <Calendar className="w-4 h-4 mr-1" />
                                  <Badge variant={deadlineStatus.color as any}>
                                    {deadlineStatus.status === 'overdue' 
                                      ? `${deadlineStatus.days} days overdue`
                                      : deadlineStatus.status === 'urgent'
                                      ? `${deadlineStatus.days} days left`
                                      : `${deadlineStatus.days} days left`
                                    }
                                  </Badge>
                                </div>
                              )}
                            </div>
                            
                             <div className="space-y-2">
                               <Button 
                                 className="w-full" 
                                 onClick={() => handleAccessRFP(invitation)}
                                 disabled={invitation.rfps.status === 'closed'}
                               >
                                 {invitation.conflict_check_required && !invitation.conflict_check_completed ? (
                                   <>
                                     <Shield className="w-4 h-4 mr-2" />
                                     Complete Conflict Check
                                   </>
                                 ) : invitation.status === 'pending' ? (
                                   <>
                                     <FileText className="w-4 h-4 mr-2" />
                                     Start Proposal
                                   </>
                                 ) : (
                                   <>
                                     <Eye className="w-4 h-4 mr-2" />
                                     Continue Working
                                   </>
                                 )}
                               </Button>
                               
                               {invitation.status !== 'submitted' && invitation.status !== 'completed' && 
                                invitation.rfps.status !== 'closed' && invitation.conflict_check_completed && (
                                 <Button 
                                   variant="outline"
                                   className="w-full" 
                                   onClick={() => handleSubmitProposal(invitation)}
                                   disabled={submitting}
                                 >
                                   <Send className="w-4 h-4 mr-2" />
                                   Submit Final Proposal
                                 </Button>
                               )}
                             </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="conflicts" className="space-y-4">
                {conflictInvitations.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                      <h3 className="text-lg font-semibold mb-2">No Conflicts</h3>
                      <p className="text-muted-foreground">
                        Great! You have no conflict issues to address.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {conflictInvitations.map((invitation) => (
                      <Card key={invitation.id} className="border-red-200">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg text-red-700">
                              {invitation.invitation_title || 'RFP Proposal'}
                            </CardTitle>
                            <Badge variant="destructive">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Conflict Identified
                            </Badge>
                          </div>
                          <CardDescription>
                            A conflict of interest has been identified for this RFP.
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <div><strong>Client:</strong> {invitation.anbieter.name}</div>
                            <div><strong>Identified:</strong> {new Date(invitation.conflict_check_data?.checkedAt || invitation.invited_at).toLocaleDateString()}</div>
                            {invitation.conflict_check_data?.conflictDetails && (
                              <div className="bg-red-50 p-3 rounded border border-red-200">
                                <strong>Conflict Details:</strong>
                                <p className="mt-1">{invitation.conflict_check_data.conflictDetails}</p>
                              </div>
                            )}
                          </div>
                          <div className="mt-4">
                            <p className="text-sm text-muted-foreground">
                              Please contact the client directly to resolve this conflict before proceeding.
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="submitted" className="space-y-4">
                {submittedInvitations.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <Send className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Submitted Proposals</h3>
                      <p className="text-muted-foreground">
                        You haven't submitted any proposals yet.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {submittedInvitations.map((invitation) => (
                      <Card key={invitation.id} className="opacity-90">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">
                              {invitation.invitation_title || 'RFP Proposal'}
                            </CardTitle>
                            {getStatusBadge(invitation)}
                          </div>
                          <CardDescription>
                            {invitation.invitation_description || 'Request for Proposal'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm text-muted-foreground mb-4">
                            <div>Law Firm: {invitation.anbieter.name}</div>
                            <div>Submitted: {new Date(invitation.invited_at).toLocaleDateString()}</div>
                            <div>Status: {invitation.rfps.status}</div>
                          </div>
                          
                          <Button 
                            variant="outline"
                            className="w-full" 
                            onClick={() => handleAccessRFP(invitation)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Proposal
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
      
      {/* Conflict Check Modal */}
      <ConflictCheckModal
        open={conflictCheckOpen}
        onClose={() => {
          setConflictCheckOpen(false);
          setSelectedInvitation(null);
        }}
        onConfirm={handleConflictCheckComplete}
        invitation={selectedInvitation}
      />
      
      {/* Confirmation Dialog */}
      <AlertDialog open={confirmSubmitOpen} onOpenChange={setConfirmSubmitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Proposal</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to submit your proposal for "{selectedInvitation?.invitation_title || 'this RFP'}"? 
              Once submitted, you may not be able to make further changes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmSubmitProposal}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Proposal'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}