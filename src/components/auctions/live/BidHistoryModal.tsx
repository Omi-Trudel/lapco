import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Download, Clock, TrendingDown } from "lucide-react";
import type { Bid, Bidder } from "@/pages/LiveAuction";

interface BidHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bids: Bid[];
  bidders: Bidder[];
}

export const BidHistoryModal = ({ open, onOpenChange, bids, bidders }: BidHistoryModalProps) => {
  const getBidder = (bidderId: string) => {
    return bidders.find(b => b.id === bidderId);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return `€${price.toLocaleString()}`;
  };

  const sortedBids = [...bids].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const exportToCsv = () => {
    const headers = ['Zeitstempel', 'Bieter', 'Gebot (EUR)', 'Notiz'];
    const rows = sortedBids.map(bid => {
      const bidder = getBidder(bid.bidder_id);
      return [
        formatTime(bid.created_at),
        bidder?.name || 'Unbekannt',
        bid.price_eur.toString(),
        bid.note || ''
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'gebotsverlauf.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Gebotsverlauf</DialogTitle>
            <Button onClick={exportToCsv} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              CSV Export
            </Button>
          </div>
        </DialogHeader>
        
        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-3">
            {sortedBids.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                Noch keine Gebote vorhanden
              </div>
            ) : (
              sortedBids.map((bid, index) => {
                const bidder = getBidder(bid.bidder_id);
                const isLatest = index === 0;
                
                return (
                  <div
                    key={bid.id}
                    className={`p-4 rounded-lg border ${
                      isLatest ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={bidder?.logo_url} alt={bidder?.name} />
                          <AvatarFallback 
                            className="text-white text-xs font-semibold"
                            style={{ backgroundColor: bidder?.color || '#666' }}
                          >
                            {bidder?.name.split(' ').map(n => n[0]).join('').slice(0, 2) || '?'}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div>
                          <h4 className="font-semibold text-sm">{bidder?.name || 'Unbekannter Bieter'}</h4>
                          {isLatest && (
                            <Badge variant="default" className="text-xs">
                              Aktuell führend
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="font-mono font-bold text-lg">
                          {formatPrice(bid.price_eur)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatTime(bid.created_at)}
                        </div>
                      </div>
                    </div>
                    
                    {bid.note && (
                      <div className="mt-2 text-sm text-muted-foreground">
                        <strong>Notiz:</strong> {bid.note}
                      </div>
                    )}
                    
                    {index < sortedBids.length - 1 && (
                      <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                        <TrendingDown className="h-3 w-3" />
                        Reduktion: {formatPrice(
                          (sortedBids[index + 1]?.price_eur || 0) - bid.price_eur
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};