import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { useProviderContext } from '@/providers/ProviderContextProvider';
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
  Eye,
  Edit
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { RFPProgressTracker } from './RFPProgressTracker';
import { ConflictCheckModal } from './ConflictCheckModal';
import { ConflictCheckCard } from './ConflictCheckCard';
import { RFPAccessCard } from './RFPAccessCard';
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
import { repairAnbieterBoards } from '@/utils/anbieterBoardRepair';
import type { RFPInvitation, ConflictCheckData } from '@/types';

export default function EnhancedExternalDashboard() {
  const [invitations, setInvitations] = useState<RFPInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [conflictCheckOpen, setConflictCheckOpen] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<RFPInvitation | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [retryFunction, setRetryFunction] = useState<(() => void) | null>(null);
  const [activeTab, setActiveTab] = useState('conflict_check');
  const { externalUser, signOut, user, loading: authLoading } = useExternalAuth();
  const { activeAnbieterId, anbieterOrganizations, setActiveAnbieterOrganization } = useProviderContext();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Monitor auth state changes and provider context
    if (authLoading) return;
    if (!user) {
      navigate('/external/auth');
      return;
    }
    if (user && !externalUser) return;
    if (externalUser || activeAnbieterId) {
      loadInvitations();
      checkAdminStatus();
    }
  }, [externalUser, user, authLoading, activeAnbieterId]);

  const loadInvitations = async () => {
    // Use activeAnbieterId from provider context if available, fallback to externalUser
    const anbieterId = activeAnbieterId || externalUser?.anbieter?.id;
    if (!anbieterId) return;
    
    try {
      const { data, error } = await ExternalService.getRFPInvitations(anbieterId);
      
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

  const checkAdminStatus = async () => {
    if (!user?.id) return;
    
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();

      setIsAdmin(!!data);
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    }
  };


  const isConflictRequired = (inv: RFPInvitation) => Boolean(inv.conflict_check_required || (inv.rfps?.step_data as any)?.conflictCheck);
  const isConflictCompleted = (inv: RFPInvitation) => Boolean(inv.conflict_check_completed);

  const handleAccessRFP = async (invitation: RFPInvitation) => {
    // Enforce conflict check gating
    if (invitation.status === 'conflict_identified') {
      toast({
        title: 'Konflikt festgestellt',
        description: 'Zugang gesperrt: Bitte wenden Sie sich an den Auftraggeber.',
        variant: 'destructive',
      });
      return;
    }
    if (isConflictRequired(invitation) && !isConflictCompleted(invitation)) {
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
    if (isConflictRequired(invitation) && !isConflictCompleted(invitation)) {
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
      case 'conflict_check':
        return invitations.filter(inv => 
          isConflictRequired(inv) && !isConflictCompleted(inv)
        );
      case 'active':
        return invitations.filter(inv => 
          ['pending', 'accessed'].includes(inv.status) && 
          inv.status !== 'conflict_identified' &&
          (!isConflictRequired(inv) || isConflictCompleted(inv))
        );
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

  const conflictCheckInvitations = getInvitationsByStatus('conflict_check');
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
              <div className="space-y-3">
                <h1 className="text-3xl font-bold text-legal-gray">RFP Dashboard</h1>
                <p className="text-muted-foreground">
                  Welcome, {externalUser?.name}
                </p>
                
                {/* Anbieter Selector */}
                {anbieterOrganizations.length > 1 && (
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-muted-foreground">Working as:</span>
                    <select
                      value={activeAnbieterId || ''}
                      onChange={(e) => {
                        const newId = e.target.value;
                        if (newId && anbieterOrganizations.find(org => org.id === newId)) {
                          setActiveAnbieterOrganization(newId);
                        }
                      }}
                      className="px-3 py-1 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {anbieterOrganizations.map((anbieter) => (
                        <option key={anbieter.id} value={anbieter.id}>
                          {anbieter.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={async () => {
                    try {
                      const result = await repairAnbieterBoards();
                      toast({
                        title: "Board Repair Complete",
                        description: `Repaired ${result.repaired}/${result.total} boards`,
                      });
                    } catch (error) {
                      toast({
                        title: "Repair Failed",
                        description: "Failed to repair boards",
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  Repair Boards
                </Button>
                <Button variant="outline" onClick={() => signOut()}>
                  Sign Out
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <Shield className="h-8 w-8 text-orange-600" />
                    <div className="ml-4">
                      <p className="text-sm text-muted-foreground">Conflict Checks</p>
                      <p className="text-2xl font-bold">{conflictCheckInvitations.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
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
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="conflict_check">
                  <Shield className="w-4 h-4 mr-2" />
                  Conflict Checks ({conflictCheckInvitations.length})
                </TabsTrigger>
                <TabsTrigger value="active">
                  <FileText className="w-4 h-4 mr-2" />
                  Active RFPs ({activeInvitations.length})
                </TabsTrigger>
                <TabsTrigger value="conflicts">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Conflicts ({conflictInvitations.length})
                </TabsTrigger>
                <TabsTrigger value="submitted">
                  <Send className="w-4 h-4 mr-2" />
                  Submitted ({submittedInvitations.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="conflict_check" className="space-y-4">
                {conflictCheckInvitations.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Pending Conflict Checks</h3>
                      <p className="text-muted-foreground">
                        All conflict checks have been completed. You can access your RFPs in the Active tab.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-orange-800 mb-2">
                        <Shield className="w-5 h-5" />
                        <span className="font-semibold">Conflict Checks Required</span>
                      </div>
                      <p className="text-sm text-orange-700">
                        You must complete conflict checks before accessing these RFPs. This ensures compliance with legal and ethical requirements.
                      </p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {conflictCheckInvitations.map((invitation) => (
                        <ConflictCheckCard
                          key={invitation.id}
                          invitation={invitation}
                          onStartConflictCheck={(inv) => {
                            setSelectedInvitation(inv);
                            setConflictCheckOpen(true);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="active" className="space-y-4">
                {activeInvitations.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Active RFPs</h3>
                      <p className="text-muted-foreground">
                        Complete your conflict checks to access available RFPs, or check back later for new invitations.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-blue-800 mb-2">
                        <FileText className="w-5 h-5" />
                        <span className="font-semibold">Ready to Work</span>
                      </div>
                      <p className="text-sm text-blue-700">
                        These RFPs are ready for you to work on. Conflict checks have been completed and you can begin or continue your proposals.
                      </p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {activeInvitations.map((invitation) => (
                        <RFPAccessCard
                          key={invitation.id}
                          invitation={invitation}
                          onAccessRFP={handleAccessRFP}
                          onSubmitProposal={handleSubmitProposal}
                          submitting={submitting}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="conflicts" className="space-y-4">
                {conflictInvitations.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">No Conflicts</h3>
                      <p className="text-muted-foreground">
                        Great! You don't have any conflicts to resolve.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {conflictInvitations.map((invitation) => (
                      <Card key={invitation.id} className="border-red-200 bg-red-50">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg text-red-800">
                              {invitation.invitation_title || 'RFP Proposal'}
                            </CardTitle>
                            {getStatusBadge(invitation)}
                          </div>
                          <CardDescription className="text-red-600">
                            {invitation.invitation_description || 'Request for Proposal'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm mb-4">
                            <div>Law Firm: {invitation.anbieter.name}</div>
                            <div>Conflict Identified: {new Date(invitation.invited_at).toLocaleDateString()}</div>
                          </div>
                          <div className="p-3 bg-red-100 border border-red-200 rounded-lg">
                            <p className="text-sm text-red-800">
                              A conflict has been identified with this RFP. Please contact the client directly to resolve this matter.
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
                        Your submitted proposals will appear here.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {submittedInvitations.map((invitation) => (
                      <Card key={invitation.id} className="border-green-200 bg-green-50">
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg text-green-800">
                              {invitation.invitation_title || 'RFP Proposal'}
                            </CardTitle>
                            <div className="flex items-center gap-2">
                              {isAdmin && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    // Navigate to anbieter board for editing
                                    navigate(`/external/anbieter-board/${invitation.rfp_id}/${invitation.anbieter.id}?token=${invitation.access_token}&admin=true`);
                                  }}
                                  className="h-8 w-8 p-0 text-green-700 hover:text-green-900 hover:bg-green-100"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              )}
                              {getStatusBadge(invitation)}
                            </div>
                          </div>
                          <CardDescription className="text-green-600">
                            {invitation.invitation_description || 'Request for Proposal'}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm mb-4">
                            <div>Law Firm: {invitation.anbieter.name}</div>
                            <div>Submitted: {new Date(invitation.invited_at).toLocaleDateString()}</div>
                            <div>Status: {invitation.rfps.status}</div>
                          </div>
                          <RFPProgressTracker 
                            invitation={invitation} 
                            workPackages={[]} 
                            submissions={{}} 
                            deadline={invitation.einreichungsfrist}
                          />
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

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={confirmSubmitOpen} onOpenChange={setConfirmSubmitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Proposal</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to submit your proposal for "{selectedInvitation?.invitation_title || 'this RFP'}"? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmitProposal}
              disabled={submitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {submitting ? 'Submitting...' : 'Submit Proposal'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}