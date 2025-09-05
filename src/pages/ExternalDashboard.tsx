import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, FileText, Clock, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';

interface RFPInvitation {
  id: string;
  rfp_id: string;
  access_token: string;
  invited_at: string;
  invitation_title: string;
  invitation_description: string;
  status: string;
  rfps: {
    id: string;
    step_data: any;
    status: string;
  };
  anbieter: {
    id: string;
    name: string;
  };
}

export default function ExternalDashboard() {
  const [invitations, setInvitations] = useState<RFPInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const { externalUser, signOut, user, loading: authLoading } = useExternalAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    console.log('ExternalDashboard - Auth state:', { user: !!user, externalUser: !!externalUser, authLoading });
    
    // Wait for auth to finish loading
    if (authLoading) {
      return;
    }

    // If no user is authenticated at all, redirect to external auth
    if (!user) {
      navigate('/external/auth');
      return;
    }

    // If user is authenticated but external profile not ready yet, wait (auto-provision happens in provider)
    if (user && !externalUser) {
      return;
    }

    if (externalUser) {
      loadInvitations();
    }
  }, [externalUser, user, authLoading, navigate, toast]);

  const loadInvitations = async () => {
    if (!externalUser?.anbieter?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('rfp_invitations')
        .select(`
          *,
          rfps(id, step_data, status),
          anbieter(id, name)
        `)
        .eq('anbieter_id', externalUser.anbieter.id)
        .order('invited_at', { ascending: false });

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

  const handleAccessRFP = (invitation: RFPInvitation) => {
    navigate(`/external/rfp/${invitation.rfp_id}/board?token=${invitation.access_token}`);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'accessed':
        return <Badge variant="secondary"><FileText className="w-3 h-3 mr-1" />In Progress</Badge>;
      case 'completed':
        return <Badge variant="default"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/external/auth');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  // Provisioning state
  if (user && !externalUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Setting up your external access...</div>
      </div>
    );
  }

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
                <h1 className="text-3xl font-bold text-legal-gray">External RFP Dashboard</h1>
                <p className="text-muted-foreground">
                  Welcome, {externalUser?.name}{externalUser?.anbieter?.name ? ` (${externalUser.anbieter.name})` : ''}
                </p>
              </div>
              <Button variant="outline" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
        {invitations.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No RFP Invitations</h3>
              <p className="text-muted-foreground">
                You don't have any active RFP invitations at the moment.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {invitations.map((invitation) => (
              <Card key={invitation.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">
                      {invitation.invitation_title || 'RFP Proposal'}
                    </CardTitle>
                    {getStatusBadge(invitation.status)}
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
                  </div>
                  
                  <Button 
                    className="w-full" 
                    onClick={() => handleAccessRFP(invitation)}
                    disabled={invitation.rfps.status === 'closed'}
                  >
                    {invitation.status === 'pending' ? 'Start Proposal' : 'Continue Working'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}