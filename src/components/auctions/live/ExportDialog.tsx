import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileText, Table, BarChart3 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import type { Auction, Bidder, Bid } from "@/pages/LiveAuction";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  auction: Auction;
  bidders: Bidder[];
  bids: Bid[];
}

export const ExportDialog = ({ open, onOpenChange, auction, bidders, bids }: ExportDialogProps) => {
  const { toast } = useToast();
  const [selectedExports, setSelectedExports] = useState({
    bidHistory: true,
    finalRanking: true,
    auctionSummary: true,
    auditLog: false
  });

  const handleExportChange = (key: string, checked: boolean) => {
    setSelectedExports(prev => ({
      ...prev,
      [key]: checked
    }));
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('de-DE');
  };

  const formatPrice = (price: number) => {
    return `€${price.toLocaleString()}`;
  };

  const getBidder = (bidderId: string) => {
    return bidders.find(b => b.id === bidderId);
  };

  const getFinalRanking = () => {
    const finalPrices: { [key: string]: { price: number; lastBidTime: string } } = {};
    
    bidders.forEach(bidder => {
      const bidderBids = bids
        .filter(bid => bid.bidder_id === bidder.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      if (bidderBids.length > 0) {
        finalPrices[bidder.id] = {
          price: bidderBids[0].price_eur,
          lastBidTime: bidderBids[0].created_at
        };
      } else {
        finalPrices[bidder.id] = {
          price: bidder.initial_price,
          lastBidTime: auction.start_time
        };
      }
    });

    return bidders
      .map(bidder => ({
        bidder,
        ...finalPrices[bidder.id]
      }))
      .sort((a, b) => a.price - b.price);
  };

  const exportToCsv = async () => {
    const exports = [];

    if (selectedExports.bidHistory) {
      const headers = ['Zeitstempel', 'Bieter', 'Gebot (EUR)', 'Notiz'];
      const rows = bids
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        .map(bid => {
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

      exports.push({ name: 'gebotsverlauf.csv', content: csvContent });
    }

    if (selectedExports.finalRanking) {
      const ranking = getFinalRanking();
      const headers = ['Rang', 'Bieter', 'Finales Gebot (EUR)', 'Letztes Gebot'];
      const rows = ranking.map((item, index) => [
        (index + 1).toString(),
        item.bidder.name,
        item.price.toString(),
        formatTime(item.lastBidTime)
      ]);

      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');

      exports.push({ name: 'endranking.csv', content: csvContent });
    }

    if (selectedExports.auctionSummary) {
      const ranking = getFinalRanking();
      const winner = ranking[0];
      const totalBids = bids.length;
      const uniqueBidders = new Set(bids.map(b => b.bidder_id)).size;
      
      const summary = [
        ['Auktions-Zusammenfassung'],
        [''],
        ['Projekt', auction.project_name],
        ['Status', auction.status],
        ['Startzeit', formatTime(auction.start_time)],
        ['Geplantes Ende', formatTime(auction.scheduled_end_time)],
        ['Tatsächliches Ende', formatTime(auction.current_end_time)],
        ['Verlängerungen', `${auction.extension_count}/${auction.max_extensions}`],
        [''],
        ['Gewinner', winner.bidder.name],
        ['Gewinngebot', formatPrice(winner.price)],
        [''],
        ['Statistiken'],
        ['Gesamte Gebote', totalBids.toString()],
        ['Aktive Bieter', uniqueBidders.toString()],
        ['Währung', auction.currency || 'EUR']
      ];

      const csvContent = summary
        .map(row => row.map(cell => `"${cell || ''}"`).join(','))
        .join('\n');

      exports.push({ name: 'auktionszusammenfassung.csv', content: csvContent });
    }

    // Download all exports
    for (const exportFile of exports) {
      const blob = new Blob([exportFile.content], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', exportFile.name);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Small delay between downloads
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    toast({
      title: "Export erfolgreich",
      description: `${exports.length} Datei(en) wurden heruntergeladen.`,
    });

    onOpenChange(false);
  };

  const exportToJson = async () => {
    const exportData = {
      auction,
      bidders,
      bids: selectedExports.bidHistory ? bids : [],
      finalRanking: selectedExports.finalRanking ? getFinalRanking() : [],
      summary: selectedExports.auctionSummary ? {
        totalBids: bids.length,
        uniqueBidders: new Set(bids.map(b => b.bidder_id)).size,
        winner: getFinalRanking()[0],
        exportedAt: new Date().toISOString()
      } : null,
      metadata: {
        exportedAt: new Date().toISOString(),
        exportedBy: 'Live Auction System',
        version: '1.0'
      }
    };

    const jsonContent = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `auktion_${auction.id}_export.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "JSON Export erfolgreich",
      description: "Auktionsdaten wurden als JSON heruntergeladen.",
    });

    onOpenChange(false);
  };

  const hasSelections = Object.values(selectedExports).some(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Auktionsdaten exportieren</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Zu exportierende Daten auswählen</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="bidHistory"
                  checked={selectedExports.bidHistory}
                  onCheckedChange={(checked) => handleExportChange('bidHistory', checked as boolean)}
                />
                <label htmlFor="bidHistory" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Gebotsverlauf (chronologisch)
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="finalRanking"
                  checked={selectedExports.finalRanking}
                  onCheckedChange={(checked) => handleExportChange('finalRanking', checked as boolean)}
                />
                <label htmlFor="finalRanking" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Endranking der Bieter
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auctionSummary"
                  checked={selectedExports.auctionSummary}
                  onCheckedChange={(checked) => handleExportChange('auctionSummary', checked as boolean)}
                />
                <label htmlFor="auctionSummary" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Auktionszusammenfassung
                </label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auditLog"
                  checked={selectedExports.auditLog}
                  onCheckedChange={(checked) => handleExportChange('auditLog', checked as boolean)}
                />
                <label htmlFor="auditLog" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Audit-Log (für Compliance)
                </label>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={exportToCsv}
              disabled={!hasSelections}
              className="flex items-center gap-2"
            >
              <Table className="h-4 w-4" />
              Als CSV exportieren
            </Button>
            
            <Button
              onClick={exportToJson}
              disabled={!hasSelections}
              variant="outline"
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Als JSON exportieren
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">
            <p><strong>CSV:</strong> Für Excel/Tabellenkalkulation, getrennte Dateien pro Datentyp</p>
            <p><strong>JSON:</strong> Für Weiterverarbeitung, alle Daten in einer strukturierten Datei</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};