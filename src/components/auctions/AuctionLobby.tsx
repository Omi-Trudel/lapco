import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, Users, Play, Pause, RotateCcw, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { useAuctionIntegration } from "@/hooks/useAuctionIntegration";
import { 
  getParticipantStatusColor, 
  getParticipantStatusLabel, 
  getActivityTypeConfig,
  formatTimeWithHours 
} from "@/domain/auctions";

interface AuctionLobbyProps {
  auctionData: any;
}

export function AuctionLobby({ auctionData }: AuctionLobbyProps) {
  const { t, i18n } = useTranslation(['auctions', 'common']);
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour in seconds
  const [isActive, setIsActive] = useState(false);
  const { participants, loading, loadParticipantsStatus, sendInvitations } = useAuctionIntegration();
  
  const lang = i18n.language === 'de' ? 'de' : 'en';
  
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

  // Use domain function for time formatting
  const formatTime = (seconds: number) => formatTimeWithHours(seconds);

  // Use domain functions for activity icons
  const getActivityIcon = (activityType?: string) => {
    if (!activityType) return null;
    const config = getActivityTypeConfig(activityType);
    if (config.iconType === 'check') {
      return <CheckCircle className={`h-4 w-4 ${config.iconColor}`} />;
    }
    if (config.iconType === 'alert') {
      return <AlertCircle className={`h-4 w-4 ${config.iconColor}`} />;
    }
    return null;
  };

  const getActivityLabel = (activityType?: string) => {
    if (!activityType) return null;
    const config = getActivityTypeConfig(activityType, lang);
    return config.label;
  };

  if (!auctionData) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            {t('auctions:lobby.createAuctionFirst')}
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
                <p className="text-xs text-muted-foreground">{t('auctions:lobby.timeRemaining')}</p>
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
                <p className="text-xs text-muted-foreground">{t('auctions:lobby.activeParticipants')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-2xl font-bold">
                <Badge variant={isActive ? "default" : "secondary"}>
                  {isActive ? t('auctions:lobby.live') : t('auctions:lobby.ready')}
                </Badge>
              </p>
              <p className="text-xs text-muted-foreground">{t('auctions:lobby.auctionStatus')}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div>
              <p className="text-2xl font-bold">15</p>
              <p className="text-xs text-muted-foreground">{t('auctions:lobby.bidsSubmitted')}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:lobby.auctionControl')}</CardTitle>
          <CardDescription>
            {t('auctions:lobby.auctionControlDesc')}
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
              {isActive ? t('auctions:lobby.pause') : t('auctions:lobby.start')}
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
              {loading ? t('auctions:lobby.sendingInvitations') : t('auctions:lobby.sendInvitations')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Participants */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:lobby.participants')}</CardTitle>
          <CardDescription>
            {t('auctions:lobby.participantsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loading ? (
              <p className="text-center text-muted-foreground">{t('auctions:lobby.loadingParticipants')}</p>
            ) : participants.length === 0 ? (
              <p className="text-center text-muted-foreground">{t('auctions:lobby.noParticipantsFound')}</p>
            ) : (
              participants.map((participant: any) => (
                <div key={participant.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${getParticipantStatusColor(participant.status)}`} />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="font-medium">{participant.anbieter?.name}</p>
                        {getActivityIcon(participant.latest_activity?.[0]?.activity_type)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {participant.last_access_at 
                          ? `${t('auctions:lobby.lastActive')}: ${new Date(participant.last_access_at).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')}`
                          : t('auctions:lobby.notJoinedYet')
                        }
                      </p>
                      {participant.latest_activity?.[0] && (
                        <p className="text-xs text-muted-foreground">
                          {getActivityLabel(participant.latest_activity[0].activity_type)}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={participant.status === "accessed" ? "default" : "secondary"}>
                    {getParticipantStatusLabel(participant.status, lang)}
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
          <CardTitle>{t('auctions:lobby.auctionProgress')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>{t('auctions:lobby.timeElapsed')}</span>
              <span>60%</span>
            </div>
            <Progress value={60} className="h-2" />
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>{t('auctions:lobby.minimumParticipantsReached')}</span>
              <span>✓</span>
            </div>
            <Progress value={100} className="h-2" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
