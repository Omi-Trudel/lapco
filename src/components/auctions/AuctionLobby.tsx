import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, Users, Play, Pause, RotateCcw, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { useAuctionIntegration } from "@/hooks/useAuctionIntegration";

interface AuctionLobbyProps {
  auctionData: any;
}

export function AuctionLobby({ auctionData }: AuctionLobbyProps) {
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour in seconds
  const [isActive, setIsActive] = useState(false);
  const { participants, loading, loadParticipantsStatus, sendInvitations } = useAuctionIntegration();
  
  // Load participants when auction data is available
  useEffect(() => {
    if (auctionData?.id) {
      loadParticipantsStatus(auctionData.id);
    }
  }, [auctionData?.id, loadParticipantsStatus]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((time) => time - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timeRemaining]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accessed":
        return "bg-accent";
      case "pending":
        return "bg-warning";
      case "declined":
        return "bg-destructive";
      case "expired":
        return "bg-muted";
      default:
        return "bg-muted";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "accessed":
        return "Verbunden";
      case "pending":
        return "Ausstehend";
      case "declined":
        return "Abgelehnt";
      case "expired":
        return "Abgelaufen";
      default:
        return "Unbekannt";
    }
  };

  const getActivityIcon = (activityType?: string) => {
    switch (activityType) {
      case "joined_lobby":
        return <CheckCircle className="h-4 w-4 text-accent" />;
      case "ready_signal":
        return <CheckCircle className="h-4 w-4 text-primary" />;
      case "connection_test":
        return <AlertCircle className="h-4 w-4 text-warning" />;
      default:
        return null;
    }
  };

  if (!auctionData) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Erstellen Sie zunächst eine Auktion im Setup-Tab
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{formatTime(timeRemaining)}</p>
                <p className="text-xs text-muted-foreground">Verbleibende Zeit</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{participants.filter(p => p.status === "accessed").length}/{participants.length}</p>
                <p className="text-xs text-muted-foreground">Aktive Teilnehmer</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-2xl font-bold">
                <Badge variant={isActive ? "default" : "secondary"}>
                  {isActive ? "LIVE" : "BEREIT"}
                </Badge>
              </p>
              <p className="text-xs text-muted-foreground">Auktionsstatus</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-2xl font-bold">15</p>
              <p className="text-xs text-muted-foreground">Gebote abgegeben</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Auktionssteuerung</CardTitle>
          <CardDescription>
            Starten, pausieren oder stoppen Sie die Auktion
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button
              onClick={() => setIsActive(!isActive)}
              variant={isActive ? "secondary" : "professional"}
              className="flex items-center gap-2"
            >
              {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isActive ? "Pausieren" : "Starten"}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setTimeRemaining(timeRemaining + 300)}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              +5 Min
            </Button>

            <Button
              variant="outline"
              onClick={() => auctionData?.id && sendInvitations(auctionData.id)}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <Mail className="h-4 w-4" />
              {loading ? 'Sende...' : 'Einladungen senden'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Participants */}
      <Card>
        <CardHeader>
          <CardTitle>Teilnehmer</CardTitle>
          <CardDescription>
            Übersicht aller eingeladenen Bieter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loading ? (
              <p className="text-center text-muted-foreground">Lade Teilnehmer...</p>
            ) : participants.length === 0 ? (
              <p className="text-center text-muted-foreground">Keine Teilnehmer gefunden</p>
            ) : (
              participants.map((participant: any) => (
                <div key={participant.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(participant.status)}`} />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{participant.anbieter?.name}</p>
                        {getActivityIcon(participant.latest_activity?.[0]?.activity_type)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {participant.last_access_at 
                          ? `Zuletzt aktiv: ${new Date(participant.last_access_at).toLocaleString()}`
                          : 'Noch nicht beigetreten'
                        }
                      </p>
                      {participant.latest_activity?.[0] && (
                        <p className="text-xs text-muted-foreground">
                          {participant.latest_activity[0].activity_type === 'joined_lobby' && 'Lobby beigetreten'}
                          {participant.latest_activity[0].activity_type === 'ready_signal' && 'Bereit signalisiert'}
                          {participant.latest_activity[0].activity_type === 'connection_test' && 'Verbindung getestet'}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={participant.status === "accessed" ? "default" : "secondary"}>
                    {getStatusLabel(participant.status)}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progress Indicators */}
      <Card>
        <CardHeader>
          <CardTitle>Auktionsfortschritt</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Zeit verstrichen</span>
              <span>60%</span>
            </div>
            <Progress value={60} className="h-2" />
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Minimale Teilnehmerzahl erreicht</span>
              <span>✓</span>
            </div>
            <Progress value={100} className="h-2" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}