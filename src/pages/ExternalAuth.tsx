import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { AuthCard } from '@/components/auth/AuthCard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RFPInvitationService, type RFPInvitation, type InvitationProvider } from '@/services/rfpInvitationService';
import { AuthService } from '@/services/authService';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

export default function ExternalAuth() {
  const { t } = useTranslation(['common']);
  const [selectedProvider, setSelectedProvider] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [invitation, setInvitation] = useState<RFPInvitation | null>(null);
  const [providers, setProviders] = useState<InvitationProvider[]>([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, externalUser } = useExternalAuth();
  const { toast } = useToast();

  const token = searchParams.get('token');

  useEffect(() => {
    if (user && externalUser) {
      navigate('/external/dashboard');
    }
  }, [user, externalUser]);

  useEffect(() => {
    if (token) {
      loadInvitation();
    } else {
      setLoading(false);
      setError(t('common:invalidAccessLink'));
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      setLoading(true);
      
      if (!RFPInvitationService.validateToken(token)) {
        throw new Error(t('common:invalidToken'));
      }

      const invitationData = await RFPInvitationService.getInvitationByToken(token!);
      
      if (!invitationData) {
        throw new Error(t('common:invitationNotFound'));
      }

      setInvitation(invitationData);
      
      const providerData = await RFPInvitationService.getProvidersForInvitation(invitationData);
      setProviders(providerData);
      
    } catch (error: any) {
      setError(error.message || t('common:errorLoadingInvitation'));
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = async (user: any) => {
    try {
      if (invitation && user) {
        await RFPInvitationService.updateInvitationStatus(invitation.id, 'accessed');
      }

      toast({
        title: user ? t('common:loginSuccessWelcome') : t('common:registrationSuccess'),
        description: user ? t('common:welcomeBack') : t('common:checkEmail'),
      });
      
      if (user) {
        navigate('/external/dashboard');
      }
    } catch (error) {
      console.error('Error updating invitation status:', error);
      if (user) {
        navigate('/external/dashboard');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner text={t('common:loadingInvitation')} />
      </div>
    );
  }

  if (!token || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md p-6">
          <Alert variant="destructive">
            <AlertDescription>
              {error || t('common:invalidAccessLinkRfp')}
            </AlertDescription>
          </Alert>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <AuthCard
        title={t('common:rfpAccessPortal')}
        description={
          invitation 
            ? t('common:invitedToParticipate', { title: invitation.invitation_title || 'RFP' })
            : t('common:accessToRfp')
        }
        onSuccess={handleAuthSuccess}
        showNameField={true}
        providerOptions={providers}
        selectedProvider={selectedProvider}
        onProviderChange={setSelectedProvider}
        token={token}
        defaultTab="signup"
      />
    </div>
  );
}
