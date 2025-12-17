import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Pause, 
  Square, 
  History, 
  Rewind, 
  Download, 
  Wifi, 
  WifiOff,
  Clock,
  Target,
  TrendingDown
} from "lucide-react";
import type { Auction, Bidder } from "@/pages/LiveAuction";

interface AuctionHeaderProps {
  auction: Auction;
  leader: { bidder: Bidder; price: number } | null;
  onShowBidHistory: () => void;
  onShowReplay: () => void;
  onShowExport: () => void;
  isRealtime: boolean;
  onToggleRealtime: () => void;
}

export const AuctionHeader = ({
  auction,
  leader,
  onShowBidHistory,
  onShowReplay,
  onShowExport,
  isRealtime,
  onToggleRealtime
}: AuctionHeaderProps) => {
  const [timeRemaining, setTimeRemaining] = useState<string>("");

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const endTime = new Date(auction.current_end_time).getTime();
      const difference = endTime - now;

      if (difference > 0) {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        
        setTimeRemaining(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      } else {
        setTimeRemaining("00:00:00");
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [auction.current_end_time]);

  const getStatusColor = () => {
    switch (auction.status) {
      case 'running': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'ended': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (auction.status) {
      case 'running': return 'Läuft';
      case 'paused': return 'Pausiert';
      case 'ended': return 'Beendet';
      case 'scheduled': return 'Geplant';
      default: return auction.status;
    }
  };

  // Use domain formatter
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(price);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{auction.project_name}</h1>
              <Badge variant="secondary" className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
                {getStatusText()}
              </Badge>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                Verbleibend: 
                <span className="font-mono font-bold text-foreground ml-1">
                  {timeRemaining}
                </span>
              </div>
              
              {auction.extension_count > 0 && (
                <div className="flex items-center gap-1">
                  <TrendingDown className="h-4 w-4" />
                  Verlängerungen: {auction.extension_count}/{auction.max_extensions}
                </div>
              )}
              
              {leader && (
                <div className="flex items-center gap-1">
                  <Target className="h-4 w-4" />
                  Führend: 
                  <span className="font-semibold text-foreground ml-1">
                    {leader.bidder.name}
                  </span>
                  <span className="font-mono font-bold text-green-600 ml-1">
                    {formatPrice(leader.price)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleRealtime}
              className={isRealtime ? 'text-green-600' : 'text-red-600'}
            >
              {isRealtime ? <Wifi className="h-4 w-4 mr-2" /> : <WifiOff className="h-4 w-4 mr-2" />}
              {isRealtime ? 'Live' : 'Offline'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onShowBidHistory}
            >
              <History className="h-4 w-4 mr-2" />
              Gebotsverlauf
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onShowReplay}
            >
              <Rewind className="h-4 w-4 mr-2" />
              Replay
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onShowExport}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>

            {auction.status === 'running' && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-yellow-600"
                >
                  <Pause className="h-4 w-4 mr-2" />
                  Pausieren
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                >
                  <Square className="h-4 w-4 mr-2" />
                  Beenden
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};