import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { AuctionTimer } from "./AuctionTimer";
import { BiddingInterface } from "./BiddingInterface";
import { PriceChart } from "./PriceChart";
import { BiddersSidebar } from "./BiddersSidebar";
import { BidHistoryModal } from "./BidHistoryModal";
import { ExportDialog } from "./ExportDialog";
import { LiveBiddingService } from "@/services/liveBiddingService";
import { useExternalAuth } from "@/hooks/useExternalAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Loader2, History, Download, RefreshCw } from "lucide-react";
import type { Auction, Bidder, Bid, ChartDataPoint } from "@/pages/LiveAuction";

export default function LiveAuctionDashboard() {
  const { t, i18n } = useTranslation(['auctions', 'common']);
  const { id } = useParams<{ id: string }>();
  const { externalUser } = useExternalAuth();
  const { toast } = useToast();

  const [auction, setAuction] = useState<Auction | null>(null);
  const [bidders, setBidders] = useState<Bidder[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [currentBidder, setCurrentBidder] = useState<Bidder | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [showBidHistory, setShowBidHistory] = useState(false);
  const [showExport, setShowExport] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Load initial data
  useEffect(() => {
    if (!id) return;
    loadAuctionData();
  }, [id]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!id || !auction) return;

    const channel = LiveBiddingService.subscribeToAuctionUpdates(
      id,
      handleNewBid,
      handleAuctionUpdate,
      handleBidderUpdate
    );

    return () => {
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [id, auction]);

  // Update connection status for current bidder
  useEffect(() => {
    if (!currentBidder) return;

    const updateConnection = async () => {
      await LiveBiddingService.updateBidderConnection(
        currentBidder.id,
        'connected',
        true
      );
      setIsConnected(true);
    };

    updateConnection();

    // Update connection status periodically
    const interval = setInterval(() => {
      LiveBiddingService.updateBidderConnection(
        currentBidder.id,
        'active',
        true
      );
    }, 30000); // Every 30 seconds

    return () => {
      clearInterval(interval);
      // Mark as disconnected when component unmounts
      LiveBiddingService.updateBidderConnection(
        currentBidder.id,
        'disconnected',
        false
      );
    };
  }, [currentBidder]);

  // Timer for auction countdown
  useEffect(() => {
    if (!auction?.current_end_time) return;

    const updateTimer = () => {
      const endTime = new Date(auction.current_end_time).getTime();
      const now = new Date().getTime();
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
      setTimeRemaining(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [auction?.current_end_time]);

  const loadAuctionData = async () => {
    if (!id) return;

    try {
      setLoading(true);

      // Load auction details
      const auctionStatus = await LiveBiddingService.getAuctionStatus(id);
      if (!auctionStatus) {
        throw new Error('Auction not found');
      }

      // Load full auction data including project name
      const { data: fullAuction } = await supabase
        .from('auctions')
        .select('*')
        .eq('id', id)
        .single();

      if (fullAuction) {
        setAuction(fullAuction);
      }

      // Load bidders
      const { data: biddersData } = await supabase
        .from('bidders')
        .select('*')
        .eq('auction_id', id);

      if (biddersData) {
        setBidders(biddersData);

        // Find current bidder based on external user
        if (externalUser) {
          const currentUserBidder = biddersData.find(bidder => 
            bidder.anbieter_id === externalUser.id
          );
          setCurrentBidder(currentUserBidder || null);
        }
      }

      // Load bids
      const { data: bidsData } = await supabase
        .from('bids')
        .select('*')
        .eq('auction_id', id)
        .eq('is_valid', true)
        .order('created_at', { ascending: true });

      if (bidsData) {
        setBids(bidsData);
      }

      // Generate chart data
      generateChartData(biddersData || [], bidsData || [], fullAuction);

    } catch (error) {
      console.error('Error loading auction data:', error);
      toast({
        title: t('common:error'),
        description: t('auctions:live.loadError'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (bidders: Bidder[], bids: Bid[], auction: Auction | null) => {
    if (!bidders.length) return;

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
  };

  const handleNewBid = (newBid: Bid) => {
    setBids(prev => [...prev, newBid]);
    
    toast({
      title: t('auctions:live.newBid'),
      description: t('auctions:live.newBidFor', { amount: formatCurrency(newBid.price_eur) }),
    });
  };

  const handleAuctionUpdate = (updatedAuction: Auction) => {
    setAuction(prev => {
      if (!prev) return updatedAuction;
      
      const wasExtended = updatedAuction.extension_count > prev.extension_count;
      if (wasExtended) {
        toast({
          title: t('auctions:live.auctionExtended'),
          description: t('auctions:live.auctionExtendedDesc'),
        });
      }
      
      return updatedAuction;
    });
  };

  const handleBidderUpdate = (updatedBidder: Bidder) => {
    setBidders(prev => 
      prev.map(bidder => 
        bidder.id === updatedBidder.id ? updatedBidder : bidder
      )
    );
  };

  const getCurrentPrices = () => {
    const prices: { [key: string]: number } = {};
    
    bidders.forEach(bidder => {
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

  const getCurrentLowestPrice = () => {
    const prices = getCurrentPrices();
    return Math.min(...Object.values(prices));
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
            <Alert>
              <AlertDescription>
                {t('auctions:live.auctionNotFound')}
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  if (!currentBidder) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center h-96">
            <Alert>
              <AlertDescription>
                {t('auctions:live.notRegisteredAsBidder')}
              </AlertDescription>
            </Alert>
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
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{auction.project_name}</h1>
              <p className="text-muted-foreground">{t('auctions:live.dashboard')}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowBidHistory(true)}>
                <History className="h-4 w-4 mr-2" />
                {t('auctions:live.bidHistory')}
              </Button>
              <Button variant="outline" onClick={() => setShowExport(true)}>
                <Download className="h-4 w-4 mr-2" />
                {t('auctions:live.export')}
              </Button>
              <Button variant="outline" onClick={loadAuctionData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                {t('auctions:live.refresh')}
              </Button>
            </div>
          </div>

          {/* Timer */}
          <div className="mb-6">
            <AuctionTimer auction={auction} />
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Bidding Interface */}
            <div className="lg:col-span-1 space-y-6">
              <BiddingInterface
                auction={auction}
                bidder={currentBidder}
                currentLowestPrice={getCurrentLowestPrice()}
                timeRemaining={timeRemaining}
                isConnected={isConnected}
                onBidSubmitted={loadAuctionData}
              />
            </div>

            {/* Center Column - Price Chart */}
            <div className="lg:col-span-1">
              <PriceChart 
                data={chartData}
                bidders={bidders}
                auction={auction}
              />
            </div>

            {/* Right Column - Bidders Sidebar */}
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

      {/* Modals */}
      <BidHistoryModal 
        open={showBidHistory}
        onOpenChange={setShowBidHistory}
        bids={bids}
        bidders={bidders}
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
}
