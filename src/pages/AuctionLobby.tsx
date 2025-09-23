import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { AuctionAccessService } from '@/services/auctionAccessService';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Clock, 
  Users, 
  Shield, 
  CheckCircle, 
  AlertCircle, 
  Wifi,
  LogOut
} from 'lucide-react';

interface LobbyStatus {
  auction: {
    status: string;
    start_time: string;
    current_end_time: string;
  };
  anbieter: {
    id: string;
    name: string;
    logo_url?: string;
  };
  activities: Array<{
    activity_type: string;
    activity_data: any;
    created_at: string;
  }>;
  canJoin: boolean;
}

export default function AuctionLobby() {
  const { auctionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, externalUser, signOut } = useExternalAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [lobbyStatus, setLobbyStatus] = useState<LobbyStatus | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [isReady, setIsReady] = useState(false);

  const token = searchParams.get('token');

  useEffect(() => {
    if (!user || !externalUser) {
      navigate(`/auction-auth?token=${token}`);
      return;
    }

    if (auctionId && token) {
      loadLobbyStatus();
      // Set up polling for status updates
      const interval = setInterval(loadLobbyStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [auctionId, token, user, externalUser]);

  useEffect(() => {
    if (lobbyStatus?.auction) {
      calculateTimeRemaining();
      const timer = setInterval(calculateTimeRemaining, 1000);
      return () => clearInterval(timer);
    }
  }, [lobbyStatus]);

  const loadLobbyStatus = async () => {
    try {
      if (!auctionId || !token) return;

      const status = await AuctionAccessService.getAuctionLobbyStatus(auctionId, token);
      setLobbyStatus(status);

      // Track joining lobby on first load
      if (!lobbyStatus) {
        await AuctionAccessService.trackLobbyActivity(
          auctionId,
          status.anbieter.id,
          'joined_lobby'
        );
      }

      setConnectionStatus('connected');
    } catch (error: any) {
      console.error('Error loading lobby status:', error);
      setConnectionStatus('error');
      toast({
        title: 'Verbindungsfehler',
        description: error.message || 'Fehler beim Laden des Lobby-Status',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateTimeRemaining = () => {
    if (!lobbyStatus?.auction.start_time) return;

    const now = new Date().getTime();
    const startTime = new Date(lobbyStatus.auction.start_time).getTime();
    const endTime = new Date(lobbyStatus.auction.current_end_time).getTime();

    if (lobbyStatus.auction.status === 'pending') {
      const timeToStart = startTime - now;
      if (timeToStart > 0) {
        const hours = Math.floor(timeToStart / (1000 * 60 * 60));
        const minutes = Math.floor((timeToStart % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeToStart % (1000 * 60)) / 1000);
        setTimeRemaining(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setTimeRemaining('Startet jetzt...');
      }
    } else if (lobbyStatus.auction.status === 'live') {
      const timeToEnd = endTime - now;
      if (timeToEnd > 0) {
        const hours = Math.floor(timeToEnd / (1000 * 60 * 60));
        const minutes = Math.floor((timeToEnd % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeToEnd % (1000 * 60)) / 1000);
        setTimeRemaining(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setTimeRemaining('Auktion beendet');
      }
    }
  };

  const handleConnectionTest = async () => {
    try {
      setConnectionStatus('connecting');
      
      if (auctionId && lobbyStatus) {
        await AuctionAccessService.trackLobbyActivity(
          auctionId,
          lobbyStatus.anbieter.id,
          'connection_test',
          { timestamp: new Date().toISOString() }
        );
        
        toast({
          title: 'Verbindungstest erfolgreich',
          description: 'Ihre Verbindung zur Auktion ist stabil.'
        });
        
        setConnectionStatus('connected');
      }
    } catch (error) {
      setConnectionStatus('error');
      toast({
        title: 'Verbindungstest fehlgeschlagen',
        description: 'Bitte überprüfen Sie Ihre Internetverbindung.',
        variant: 'destructive'
      });
    }
  };

  const handleReadyToggle = async () => {
    try {
      const newReadyState = !isReady;
      setIsReady(newReadyState);

      if (auctionId && lobbyStatus) {
        await AuctionAccessService.trackLobbyActivity(
          auctionId,
          lobbyStatus.anbieter.id,
          'ready_signal',
          { ready: newReadyState }
        );

        toast({
          title: newReadyState ? 'Bereitschaft signalisiert' : 'Bereitschaft zurückgezogen',
          description: newReadyState 
            ? 'Sie sind bereit für die Auktion.' 
            : 'Bereitschaftsstatus zurückgesetzt.'
        });
      }
    } catch (error) {
      toast({
        title: 'Fehler',
        description: 'Bereitschaftsstatus konnte nicht aktualisiert werden.',
        variant: 'destructive'
      });
      // Revert state on error
      setIsReady(!isReady);
    }
  };

  const handleJoinAuction = () => {
    if (auctionId && token) {
      navigate(`/auctions/${auctionId}/live?token=${token}`);
    }
  };

  const handleLeaveAuction = async () => {
    try {
      if (auctionId && lobbyStatus) {
        await AuctionAccessService.trackLobbyActivity(
          auctionId,
          lobbyStatus.anbieter.id,
          'left_lobby'
        );
      }
    } catch (error) {
      console.error('Error tracking leave activity:', error);
    } finally {
      await signOut();
      navigate('/');
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Wifi className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusLabel = () => {
    switch (lobbyStatus?.auction.status) {
      case 'pending':
        return { label: 'Ausstehend', color: 'bg-yellow-100 text-yellow-800' };
      case 'live':
        return { label: 'Live', color: 'bg-green-100 text-green-800' };
      case 'completed':
        return { label: 'Abgeschlossen', color: 'bg-gray-100 text-gray-800' };
      default:
        return { label: 'Unbekannt', color: 'bg-gray-100 text-gray-800' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner text="Trete Auktions-Lobby bei..." />
      </div>
    );
  }

  if (!lobbyStatus) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md p-6">
          <Alert variant="destructive">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Zugang zur Auktions-Lobby fehlgeschlagen. Bitte versuchen Sie es erneut.
            </AlertDescription>
          </Alert>
        </Card>
      </div>
    );
  }

  const statusInfo = getStatusLabel();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Auktions-Lobby</h1>
            <p className="text-muted-foreground">
              Angemeldet als: {lobbyStatus.anbieter.name}
            </p>
          </div>
          <Button variant="outline" onClick={handleLeaveAuction}>
            <LogOut className="h-4 w-4 mr-2" />
            Verlassen
          </Button>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Auction Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" />
                Auktionsstatus
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className={statusInfo.color}>
                {statusInfo.label}
              </Badge>
              {timeRemaining && (
                <p className="text-sm text-muted-foreground mt-2">
                  {lobbyStatus.auction.status === 'pending' ? 'Startet in:' : 'Verbleibende Zeit:'}
                  <br />
                  <span className="font-mono text-lg">{timeRemaining}</span>
                </p>
              )}
            </CardContent>
          </Card>

          {/* Connection Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                {getStatusIcon()}
                Verbindung
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm">
                  Status: {connectionStatus === 'connected' ? 'Verbunden' : 
                           connectionStatus === 'error' ? 'Fehler' : 'Verbinde...'}
                </p>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={handleConnectionTest}
                  disabled={connectionStatus === 'connecting'}
                >
                  Verbindung testen
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Ready Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Bereitschaft
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm">
                  {isReady ? 'Bereit für Auktion' : 'Nicht bereit'}
                </p>
                <Button 
                  size="sm" 
                  variant={isReady ? "default" : "outline"}
                  onClick={handleReadyToggle}
                >
                  {isReady ? 'Bereit ✓' : 'Als bereit markieren'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        {lobbyStatus.canJoin && lobbyStatus.auction.status === 'live' && (
          <Card className="p-6 border-l-4 border-l-green-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-green-600">
                  Auktion ist live!
                </h3>
                <p className="text-muted-foreground">
                  Sie können jetzt an der Auktion teilnehmen.
                </p>
              </div>
              <Button 
                size="lg" 
                onClick={handleJoinAuction}
                className="bg-green-600 hover:bg-green-700"
              >
                Auktion beitreten
              </Button>
            </div>
          </Card>
        )}

        {/* Waiting Message */}
        {lobbyStatus.auction.status === 'pending' && (
          <Card className="p-6 border-l-4 border-l-blue-500">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-blue-500" />
              <div>
                <h3 className="text-lg font-semibold text-blue-600">
                  Warten auf Auktionsstart
                </h3>
                <p className="text-muted-foreground">
                  Die Auktion startet automatisch zur geplanten Zeit. 
                  Bleiben Sie in der Lobby, um benachrichtigt zu werden.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Recent Activity */}
        {lobbyStatus.activities.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Letzte Aktivitäten</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {lobbyStatus.activities.slice(0, 5).map((activity, index) => (
                  <div key={index} className="text-sm border-l-2 border-l-muted pl-3">
                    <div className="flex justify-between">
                      <span>
                        {activity.activity_type === 'joined_lobby' && 'Lobby beigetreten'}
                        {activity.activity_type === 'connection_test' && 'Verbindungstest'}
                        {activity.activity_type === 'ready_signal' && 'Bereitschaftssignal'}
                        {activity.activity_type === 'left_lobby' && 'Lobby verlassen'}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(activity.created_at).toLocaleTimeString('de-DE')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}