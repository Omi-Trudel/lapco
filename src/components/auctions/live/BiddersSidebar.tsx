import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown, TrendingDown, Clock } from "lucide-react";
import type { Bidder, Bid } from "@/pages/LiveAuction";

interface BiddersSidebarProps {
  bidders: Bidder[];
  currentPrices: { [key: string]: number };
  leader: { bidder: Bidder; price: number } | null;
  bids: Bid[];
}

export const BiddersSidebar = ({ bidders, currentPrices, leader, bids }: BiddersSidebarProps) => {
  const { t, i18n } = useTranslation(['auctions', 'common']);

  const lang = i18n.language === 'de' ? 'de-DE' : 'en-GB';

  const getLastBidTime = (bidderId: string) => {
    const bidderBids = bids
      .filter(bid => bid.bidder_id === bidderId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    return bidderBids.length > 0 ? bidderBids[0].created_at : null;
  };

  const getDelta = (bidderId: string) => {
    const bidderPrice = currentPrices[bidderId];
    const leaderPrice = leader?.price;
    
    if (!leaderPrice || !bidderPrice || bidderId === leader?.bidder.id) {
      return 0;
    }
    
    return bidderPrice - leaderPrice;
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString(lang, { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const sortedBidders = [...bidders].sort((a, b) => {
    const priceA = currentPrices[a.id] || a.initial_price;
    const priceB = currentPrices[b.id] || b.initial_price;
    return priceA - priceB; // Sort by lowest price first (leading)
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="h-5 w-5 text-yellow-500" />
          {t('auctions:sidebar.bidderRanking')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedBidders.map((bidder, index) => {
          const currentPrice = currentPrices[bidder.id] || bidder.initial_price;
          const isLeader = leader?.bidder.id === bidder.id;
          const delta = getDelta(bidder.id);
          const lastBidTime = getLastBidTime(bidder.id);
          
          return (
            <div
              key={bidder.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                isLeader 
                  ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-950/20' 
                  : 'border-border bg-card'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={bidder.logo_url} alt={bidder.name} />
                      <AvatarFallback 
                        className="text-white font-semibold"
                        style={{ backgroundColor: bidder.color }}
                      >
                        {bidder.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    {isLeader && (
                      <Crown className="absolute -top-1 -right-1 h-4 w-4 text-yellow-500" />
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-sm">{bidder.name}</h4>
                    <Badge variant={isLeader ? "default" : "secondary"} className="text-xs">
                      {t('auctions:bidderConsole.rank')} {index + 1}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{t('auctions:sidebar.currentBid')}:</span>
                  <span className="font-mono font-bold text-lg">
                    {formatPrice(currentPrice)}
                  </span>
                </div>
                
                {delta !== 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{t('auctions:sidebar.distanceToLeader')}:</span>
                    <span className="font-mono text-sm text-red-600 flex items-center gap-1">
                      <TrendingDown className="h-3 w-3" />
                      +{formatPrice(delta)}
                    </span>
                  </div>
                )}
                
                {lastBidTime && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{t('auctions:sidebar.lastBid')}:</span>
                    <span className="font-mono text-xs flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTime(lastBidTime)}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{t('auctions:sidebar.startingPrice')}:</span>
                  <span className="font-mono text-sm text-muted-foreground">
                    {formatPrice(bidder.initial_price)}
                  </span>
                </div>
              </div>
              
              {bidder.contact && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground">{t('auctions:sidebar.contactAvailable')}</p>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
