import React, { useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export default function ExternalRFPRedirect() {
  const { rfpId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { externalUser } = useExternalAuth();
  const { toast } = useToast();
  
  const token = searchParams.get('token');

  useEffect(() => {
    if (rfpId && token && externalUser) {
      redirectToAnbieterBoard();
    }
  }, [rfpId, token, externalUser]);

  const redirectToAnbieterBoard = async () => {
    try {
      // Validate access using the token from the invitation
      const { data: invitation, error } = await supabase
        .from('rfp_invitations')
        .select('anbieter_id, rfp_id')
        .eq('access_token', token)
        .single();

      if (error || !invitation) {
        toast({
          title: "Access Error",
          description: "Invalid or expired access token. Please use the original invitation link.",
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

      // Verify that the external user has access to this anbieter
      const { data: userAccess, error: accessError } = await supabase
        .from('external_user_anbieter')
        .select('anbieter_id')
        .eq('external_user_id', externalUser?.id)
        .eq('anbieter_id', invitation.anbieter_id);

      if (accessError || !userAccess || userAccess.length === 0) {
        toast({
          title: "Access Denied",
          description: "You don't have permission to access this RFP. Please contact support if you believe this is an error.",
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

      // Redirect to the anbieter-specific board
      navigate(`/external/anbieter-board/${invitation.rfp_id}/${invitation.anbieter_id}?token=${token}`, { replace: true });
    } catch (error) {
      console.error('Error redirecting to anbieter board:', error);
      toast({
        title: "Access Error",
        description: "Failed to access RFP board. Please try again.",
        variant: "destructive",
      });
      navigate('/external/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div>Redirecting to your RFP board...</div>
    </div>
  );
}