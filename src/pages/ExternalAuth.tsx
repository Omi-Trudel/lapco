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

export default function ExternalAuth() {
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
  }, [user, externalUser, navigate]);

  useEffect(() => {
    if (token) {
      loadInvitation();
    } else {
      setLoading(false);
      setError('Ungültiger Zugangslink');
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      setLoading(true);
      
      if (!RFPInvitationService.validateToken(token)) {
        throw new Error('Ungültiger Token');
      }

      const invitationData = await RFPInvitationService.getInvitationByToken(token!);
      
      if (!invitationData) {
        throw new Error('Einladung nicht gefunden');
      }

      setInvitation(invitationData);
      
      const providerData = await RFPInvitationService.getProvidersForInvitation(invitationData);
      setProviders(providerData);
      
    } catch (error: any) {
      setError(error.message || 'Fehler beim Laden der Einladung');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = async (user: any) => {
    try {
      // Update invitation status when user successfully authenticates
      if (invitation && user) {
        await RFPInvitationService.updateInvitationStatus(invitation.id, 'accessed');
      }

      toast({
        title: user ? "Anmeldung erfolgreich" : "Registrierung erfolgreich",
        description: user ? "Willkommen zurück!" : "Bitte prüfen Sie Ihre E-Mails zur Bestätigung.",
      });
      
      if (user) {
        navigate('/external/dashboard');
      }
    } catch (error) {
      console.error('Error updating invitation status:', error);
      // Don't prevent navigation even if status update fails
      if (user) {
        navigate('/external/dashboard');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner text="Lädt Einladung..." />
      </div>
    );
  }

  if (!token || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md p-6">
          <Alert variant="destructive">
            <AlertDescription>
              {error || 'Ungültiger Zugangslink. Bitte verwenden Sie den Link aus Ihrer RFP-Einladungs-E-Mail.'}
            </AlertDescription>
          </Alert>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <AuthCard
        title="RFP Zugangsportal"
        description={
          invitation 
            ? `Sie sind eingeladen teilzunehmen an: ${invitation.invitation_title || 'RFP Ausschreibung'}`
            : 'Zugang zu RFP Ausschreibung'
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