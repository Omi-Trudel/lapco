import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { AuthCard } from '@/components/auth/AuthCard';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AuctionAccessService } from '@/services/auctionAccessService';
import { useToast } from '@/hooks/use-toast';
import { Shield, Clock, Users } from 'lucide-react';

interface AuctionInfo {
  id: string;
  project_name: string;
  start_time: string;
  current_end_time: string;
  status: string;
  currency: string;
  anbieter: {
    id: string;
    name: string;
    logo_url?: string;
  };
}

export default function AuctionAuth() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [auctionInfo, setAuctionInfo] = useState<AuctionInfo | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, externalUser } = useExternalAuth();
  const { toast } = useToast();

  const token = searchParams.get('token');

  useEffect(() => {
    if (user && externalUser && auctionInfo) {
      // User is authenticated, proceed to auction lobby
      navigate(`/auctions/${auctionInfo.id}/lobby?token=${token}`);
    }
  }, [user, externalUser, auctionInfo, navigate, token]);

  useEffect(() => {
    if (token) {
      loadAuctionInfo();
    } else {
      setLoading(false);
      setError('Ungültiger Zugangslink');
    }
  }, [token]);

  const loadAuctionInfo = async () => {
    try {
      setLoading(true);
      
      if (!token) {
        throw new Error('Ungültiger Token');
      }

      const info = await AuctionAccessService.getAuctionInfoByToken(token);
      
      if (!info) {
        throw new Error('Auktion nicht gefunden oder Token abgelaufen');
      }

      setAuctionInfo(info);
      
    } catch (error: any) {
      setError(error.message || 'Fehler beim Laden der Auktionsinformationen');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = async (user: any) => {
    try {
      if (auctionInfo && user && token) {
        // Track first access to auction
        await AuctionAccessService.trackAuctionAccess(token, 'first_access');
        
        toast({
          title: "Anmeldung erfolgreich",
          description: `Willkommen zur Auktion: ${auctionInfo.project_name}`,
        });
        
        // Redirect to auction lobby
        navigate(`/auctions/${auctionInfo.id}/lobby?token=${token}`);
      }
    } catch (error) {
      console.error('Error tracking auction access:', error);
      // Don't prevent navigation even if tracking fails
      if (auctionInfo && user) {
        navigate(`/auctions/${auctionInfo.id}/lobby?token=${token}`);
      }
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString('de-DE', {
      dateStyle: 'short',
      timeStyle: 'short'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'live': return 'text-green-600 bg-green-50';
      case 'completed': return 'text-gray-600 bg-gray-50';
      default: return 'text-blue-600 bg-blue-50';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner text="Lädt Auktionsinformationen..." />
      </div>
    );
  }

  if (!token || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md p-6">
          <Alert variant="destructive">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              {error || 'Ungültiger Zugangslink. Bitte verwenden Sie den Link aus Ihrer Auktions-Einladungs-E-Mail.'}
            </AlertDescription>
          </Alert>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Auction Info Card */}
        {auctionInfo && (
          <Card className="p-6 border-l-4 border-l-primary">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {auctionInfo.project_name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Eingeladen als: {auctionInfo.anbieter.name}
                  </p>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(auctionInfo.status)}`}>
                  {auctionInfo.status === 'pending' && 'Ausstehend'}
                  {auctionInfo.status === 'live' && 'Live'}
                  {auctionInfo.status === 'completed' && 'Abgeschlossen'}
                  {!['pending', 'live', 'completed'].includes(auctionInfo.status) && 'Geplant'}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium">Start</div>
                    <div className="text-muted-foreground">
                      {formatTime(auctionInfo.start_time)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium">Ende</div>
                    <div className="text-muted-foreground">
                      {formatTime(auctionInfo.current_end_time)}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>Währung: {auctionInfo.currency}</span>
              </div>
            </div>
          </Card>
        )}

        {/* Authentication Card */}
        <AuthCard
          title="Auktions-Zugang"
          description={
            auctionInfo 
              ? `Melden Sie sich an, um an der Auktion "${auctionInfo.project_name}" teilzunehmen`
              : 'Zugang zur Auktion'
          }
          onSuccess={handleAuthSuccess}
          showNameField={true}
          providerOptions={auctionInfo ? [{ 
            id: auctionInfo.anbieter.id, 
            name: auctionInfo.anbieter.name 
          }] : []}
          selectedProvider={auctionInfo?.anbieter.id || ''}
          onProviderChange={() => {}} // Fixed provider for auction access
          token={token}
          defaultTab="signin"
          showProviderSelection={false}
        />
      </div>
    </div>
  );
}