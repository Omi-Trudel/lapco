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
      // Find the anbieter ID for the current external user
      const { data: userAnbieter, error } = await supabase
        .from('external_user_anbieter')
        .select('anbieter_id')
        .eq('external_user_id', externalUser?.id)
        .single();

      if (error || !userAnbieter) {
        toast({
          title: "Access Error",
          description: "Could not determine your organization. Please contact support.",
          variant: "destructive",
        });
        navigate('/external/dashboard');
        return;
      }

      // Redirect to the anbieter-specific board
      navigate(`/external/anbieter-board/${rfpId}/${userAnbieter.anbieter_id}?token=${token}`, { replace: true });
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