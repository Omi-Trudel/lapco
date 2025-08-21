import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { PriceChart } from "@/components/auctions/live/PriceChart";
import { BiddersSidebar } from "@/components/auctions/live/BiddersSidebar";
import { AuctionHeader } from "@/components/auctions/live/AuctionHeader";
import { BidHistoryModal } from "@/components/auctions/live/BidHistoryModal";
import { ReplayController } from "@/components/auctions/live/ReplayController";
import { ExportDialog } from "@/components/auctions/live/ExportDialog";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

export interface Auction {
  id: string;
  project_name: string;
  start_time: string;
  scheduled_end_time: string;
  current_end_time: string;
  status: string;
  anti_sniping_window_min: number;
  anti_sniping_extension_min: number;
  max_extensions: number;
  extension_count: number;
  currency: string;
  reserve_price?: number;
}

export interface Bidder {
  id: string;
  auction_id: string;
  name: string;
  logo_url?: string;
  color: string;
  initial_price: number;
  contact?: any;
}

export interface Bid {
  id: string;
  auction_id: string;
  bidder_id: string;
  price_eur: number;
  created_at: string;
  note?: string;
}

export interface ChartDataPoint {
  time: number;
  timestamp: string;
  [key: string]: number | string;
}

const LiveAuction = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bidders, setBidders] = useState<Bidder[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBidHistory, setShowBidHistory] = useState(false);
  const [showReplay, setShowReplay] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [isRealtime, setIsRealtime] = useState(true);

  // Fetch initial data
  useEffect(() => {
    if (!id) return;
    
    const fetchAuctionData = async () => {
      try {
        // Fetch auction
        const { data: auctionData, error: auctionError } = await supabase
          .from('auctions')
          .select('*')
          .eq('id', id)
          .single();

        if (auctionError) throw auctionError;
        setAuction(auctionData);

        // Fetch bidders
        const { data: biddersData, error: biddersError } = await supabase
          .from('bidders')
          .select('*')
          .eq('auction_id', id);

        if (biddersError) throw biddersError;
        setBidders(biddersData || []);

        // Fetch bids
        const { data: bidsData, error: bidsError } = await supabase
          .from('bids')
          .select('*')
          .eq('auction_id', id)
          .order('created_at', { ascending: true });

        if (bidsError) throw bidsError;
        setBids(bidsData || []);

      } catch (error) {
        console.error('Error fetching auction data:', error);
        toast({
          title: "Fehler",
          description: "Auktionsdaten konnten nicht geladen werden.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAuctionData();
  }, [id, toast]);

  // Set up realtime subscription
  useEffect(() => {
    if (!id || !isRealtime) return;

    const channel = supabase
      .channel('auction-live')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bids',
          filter: `auction_id=eq.${id}`
        },
        (payload) => {
          console.log('New bid received:', payload);
          const newBid = payload.new as Bid;
          setBids(prev => [...prev, newBid]);
          
          toast({
            title: "Neues Gebot",
            description: `Neues Gebot für €${newBid.price_eur.toLocaleString()}`,
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'auctions',
          filter: `id=eq.${id}`
        },
        (payload) => {
          console.log('Auction updated:', payload);
          const updatedAuction = payload.new as Auction;
          setAuction(updatedAuction);
          
          if (updatedAuction.extension_count > (auction?.extension_count || 0)) {
            toast({
              title: "Auktion verlängert",
              description: "Die Auktion wurde aufgrund eines Last-Minute-Gebots verlängert.",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, isRealtime, auction?.extension_count, toast]);

  // Generate chart data
  useEffect(() => {
    if (!bidders.length || !bids.length) return;

    const startTime = auction ? new Date(auction.start_time).getTime() : Date.now();
    const data: ChartDataPoint[] = [];
    
    // Create bidder price tracking
    const bidderPrices: { [key: string]: number } = {};
    bidders.forEach(bidder => {
      bidderPrices[bidder.id] = bidder.initial_price;
    });

    // Add initial data point
    const initialPoint: ChartDataPoint = {
      time: 0,
      timestamp: auction?.start_time || new Date().toISOString()
    };
    
    bidders.forEach(bidder => {
      initialPoint[bidder.id] = bidder.initial_price;
    });
    data.push(initialPoint);

    // Process bids chronologically
    bids.forEach(bid => {
      const bidTime = new Date(bid.created_at).getTime();
      const relativeTime = Math.max(0, bidTime - startTime);
      
      // Update bidder price
      bidderPrices[bid.bidder_id] = bid.price_eur;
      
      // Create new data point
      const dataPoint: ChartDataPoint = {
        time: relativeTime,
        timestamp: bid.created_at
      };
      
      // Add all current prices
      bidders.forEach(bidder => {
        dataPoint[bidder.id] = bidderPrices[bidder.id];
      });
      
      data.push(dataPoint);
    });

    setChartData(data);
  }, [bidders, bids, auction]);

  const getCurrentPrices = () => {
    const prices: { [key: string]: number } = {};
    
    bidders.forEach(bidder => {
      // Find the last bid for this bidder
      const lastBid = [...bids]
        .filter(bid => bid.bidder_id === bidder.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
      
      prices[bidder.id] = lastBid ? lastBid.price_eur : bidder.initial_price;
    });
    
    return prices;
  };

  const getLeaderInfo = () => {
    const prices = getCurrentPrices();
    let leaderId = '';
    let lowestPrice = Infinity;
    
    Object.entries(prices).forEach(([bidderId, price]) => {
      if (price < lowestPrice) {
        lowestPrice = price;
        leaderId = bidderId;
      }
    });
    
    const leader = bidders.find(b => b.id === leaderId);
    return leader ? { bidder: leader, price: lowestPrice } : null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center h-96">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center h-96">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Auktion nicht gefunden</h2>
              <p className="text-muted-foreground">Die angeforderte Auktion existiert nicht oder wurde entfernt.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <AuctionHeader 
            auction={auction}
            leader={getLeaderInfo()}
            onShowBidHistory={() => setShowBidHistory(true)}
            onShowReplay={() => setShowReplay(true)}
            onShowExport={() => setShowExport(true)}
            isRealtime={isRealtime}
            onToggleRealtime={() => setIsRealtime(!isRealtime)}
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-6">
            <div className="lg:col-span-3">
              <PriceChart 
                data={chartData}
                bidders={bidders}
                auction={auction}
              />
            </div>
            
            <div className="lg:col-span-1">
              <BiddersSidebar 
                bidders={bidders}
                currentPrices={getCurrentPrices()}
                leader={getLeaderInfo()}
                bids={bids}
              />
            </div>
          </div>
        </main>
      </div>

      <BidHistoryModal 
        open={showBidHistory}
        onOpenChange={setShowBidHistory}
        bids={bids}
        bidders={bidders}
      />

      <ReplayController 
        open={showReplay}
        onOpenChange={setShowReplay}
        bids={bids}
        bidders={bidders}
        auction={auction}
      />

      <ExportDialog 
        open={showExport}
        onOpenChange={setShowExport}
        auction={auction}
        bidders={bidders}
        bids={bids}
      />
    </div>
  );
};

export default LiveAuction;