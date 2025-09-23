import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuctionTimerProps {
  auction: any;
  className?: string;
}

export function AuctionTimer({ auction, className }: AuctionTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [phase, setPhase] = useState(auction?.current_phase || 'setup');

  useEffect(() => {
    if (!auction?.current_end_time) return;

    const updateTimer = () => {
      const endTime = new Date(auction.current_end_time).getTime();
      const now = new Date().getTime();
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
      
      setTimeRemaining(remaining);
      setPhase(auction.current_phase);

      if (remaining === 0 && auction.current_phase === 'active') {
        setPhase('ended');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [auction?.current_end_time, auction?.current_phase]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getPhaseDisplay = (currentPhase: string) => {
    switch (currentPhase) {
      case 'setup':
        return { 
          label: 'Vorbereitung', 
          variant: 'secondary' as const, 
          icon: <Clock className="h-3 w-3" /> 
        };
      case 'lobby':
        return { 
          label: 'Lobby', 
          variant: 'outline' as const, 
          icon: <Clock className="h-3 w-3" /> 
        };
      case 'active':
        return { 
          label: 'Aktiv', 
          variant: 'default' as const, 
          icon: <Clock className="h-3 w-3" /> 
        };
      case 'paused':
        return { 
          label: 'Pausiert', 
          variant: 'secondary' as const, 
          icon: <AlertTriangle className="h-3 w-3" /> 
        };
      case 'ended':
        return { 
          label: 'Beendet', 
          variant: 'outline' as const, 
          icon: <CheckCircle className="h-3 w-3" /> 
        };
      case 'cancelled':
        return { 
          label: 'Abgebrochen', 
          variant: 'destructive' as const, 
          icon: <AlertTriangle className="h-3 w-3" /> 
        };
      default:
        return { 
          label: 'Unbekannt', 
          variant: 'secondary' as const, 
          icon: <Clock className="h-3 w-3" /> 
        };
    }
  };

  const phaseDisplay = getPhaseDisplay(phase);
  const isAntiSnipingWindow = timeRemaining <= (auction?.anti_sniping_window_min * 60 || 300);
  const isUrgent = timeRemaining <= 60; // Last minute
  const isActive = phase === 'active';

  return (
    <Card className={cn("border-primary", className)}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant={phaseDisplay.variant} className="flex items-center gap-1">
                {phaseDisplay.icon}
                {phaseDisplay.label}
              </Badge>
              
              {auction?.extension_count > 0 && (
                <Badge variant="outline" className="text-xs">
                  {auction.extension_count}x verlängert
                </Badge>
              )}
              
              {isActive && auction?.live_participants_count !== undefined && (
                <Badge variant="secondary" className="text-xs">
                  {auction.live_participants_count} Teilnehmer
                </Badge>
              )}
            </div>
            
            {isActive && isAntiSnipingWindow && (
              <Badge variant="destructive" className="animate-pulse text-xs">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Anti-Sniping aktiv
              </Badge>
            )}
          </div>

          <div className="text-right">
            {isActive && timeRemaining > 0 ? (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Verbleibende Zeit</p>
                <p className={cn(
                  "text-2xl font-mono font-bold",
                  isUrgent && "text-destructive animate-pulse",
                  !isUrgent && isAntiSnipingWindow && "text-orange-600",
                  !isAntiSnipingWindow && "text-primary"
                )}>
                  {formatTime(timeRemaining)}
                </p>
              </div>
            ) : isActive && timeRemaining === 0 ? (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-semibold text-destructive">
                  Zeit abgelaufen
                </p>
              </div>
            ) : phase === 'ended' ? (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-semibold text-green-600">
                  Auktion beendet
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-lg font-semibold text-muted-foreground">
                  {phaseDisplay.label}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Additional auction details */}
        {isActive && (
          <div className="mt-3 pt-3 border-t">
            <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
              <div>
                <span className="block">Geplantes Ende:</span>
                <span className="font-medium">
                  {new Date(auction.scheduled_end_time).toLocaleTimeString('de-DE', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div>
                <span className="block">Aktuelles Ende:</span>
                <span className="font-medium">
                  {new Date(auction.current_end_time).toLocaleTimeString('de-DE', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}