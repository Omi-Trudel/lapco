import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Play, Pause, RotateCcw, Clock, Users, TrendingDown, Gavel } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface DemoBidder {
  id: string;
  name: string;
  color: string;
  currentBid: number;
  lastActivity: string;
  status: 'online' | 'bidding' | 'waiting' | 'dropped';
  avatar: string;
  personality: 'aggressive' | 'conservative' | 'strategic';
  floorPrice: number;
  minDecrementPct: number; // minimum % decrement per step
  maxDecrementPct: number; // maximum % decrement per step
  responseDelay: number; // seconds
  dropoutThreshold: number; // margin percentage below which they drop out
}

interface DemoBid {
  timestamp: number;
  bidder: string;
  amount: number;
  isLeader: boolean;
}

interface AuctionEvent {
  time: number;
  type: 'bid' | 'extension' | 'leader_change';
  bidder?: string;
  amount?: number;
  message: string;
}

const INITIAL_BIDDERS: DemoBidder[] = [
  {
    id: 'BigLaw',
    name: 'BigLaw & Associates',
    color: '#3B82F6',
    currentBid: 835000,
    lastActivity: 'Just now',
    status: 'online',
    avatar: 'BL',
    personality: 'strategic',
    floorPrice: 745000,
    minDecrementPct: 0.08,
    maxDecrementPct: 0.10,
    responseDelay: 45,
    dropoutThreshold: 0.12
  },
  {
    id: 'meridian',
    name: 'Meridian Legal Partners',
    color: '#10B981',
    currentBid: 785000,
    lastActivity: '30s ago',
    status: 'waiting',
    avatar: 'ML',
    personality: 'aggressive',
    floorPrice: 460000,
    minDecrementPct: 0.08,
    maxDecrementPct: 0.13,
    responseDelay: 20,
    dropoutThreshold: 0.03
  },
  {
    id: 'newlaw',
    name: 'newlaw Challengers',
    color: '#F59E0B',
    currentBid: 695000,
    lastActivity: '1m ago',
    status: 'waiting',
    avatar: 'NL',
    personality: 'conservative',
    floorPrice: 630000,
    minDecrementPct: 0.08,
    maxDecrementPct: 0.10,
    responseDelay: 60,
    dropoutThreshold: 0.10
  }
];

// Track pending reactions for each bidder
interface PendingReaction {
  bidderId: string;
  triggerTime: number;
  executed: boolean;
}

interface AuctionSimulationDemoProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuctionSimulationDemo({ open, onOpenChange }: AuctionSimulationDemoProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [bidders, setBidders] = useState<DemoBidder[]>(INITIAL_BIDDERS);
  const [bids, setBids] = useState<DemoBid[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  const [phase, setPhase] = useState<'setup' | 'active' | 'ending' | 'ended'>('setup');
  const [totalDuration] = useState(120);
  const [antiSnipingActive, setAntiSnipingActive] = useState(false);
  const [pendingReactions, setPendingReactions] = useState<PendingReaction[]>([]);
  const [lastBidTime, setLastBidTime] = useState<number>(0);
  const [bidCounts, setBidCounts] = useState<Record<string, number>>({
    'BigLaw': 0,
    'meridian': 0,
    'newlaw': 0
  });

  // Reset simulation
  const resetSimulation = () => {
    setCurrentTime(0);
    setIsPlaying(false);
    setBidders(INITIAL_BIDDERS);
    setBids([]);
    setEvents([]);
    setPhase('setup');
    setAntiSnipingActive(false);
    setPendingReactions([]);
    setLastBidTime(0);
    setBidCounts({
      'BigLaw': 0,
      'meridian': 0,
      'newlaw': 0
    });
  };

  // Calculate if a bidder should drop out
  const shouldDropOut = (bidder: DemoBidder, currentLeaderBid: number): boolean => {
    const margin = (bidder.currentBid - bidder.floorPrice) / bidder.currentBid;
    return margin < bidder.dropoutThreshold || currentLeaderBid < bidder.floorPrice;
  };

  // Calculate competitive bid response
  const calculateCompetitiveBid = (bidder: DemoBidder, currentLeaderBid: number, _timeInAuction: number): number => {
    // Percentage-based decrement (8-13% of current bid, realistic auction behavior)
    const pctDecrement = bidder.minDecrementPct + 
      Math.random() * (bidder.maxDecrementPct - bidder.minDecrementPct);
    const decrement = Math.floor(bidder.currentBid * pctDecrement);
    
    let newBid: number;
    
    // If bidder is above the leader, undercut the leader by the percentage
    if (bidder.currentBid > currentLeaderBid) {
      newBid = currentLeaderBid - Math.floor(currentLeaderBid * pctDecrement * 0.5);
    } else {
      newBid = bidder.currentBid - decrement;
    }
    
    // Ensure we don't go below floor price
    newBid = Math.max(newBid, bidder.floorPrice);
    
    // Round to nearest 1000
    newBid = Math.round(newBid / 1000) * 1000;
    
    return newBid;
  };

  // Trigger competitive reactions when a bid is placed
  const triggerCompetitiveReactions = (biddingBidderId: string, newLeaderBid: number, currentTime: number) => {
    const newReactions: PendingReaction[] = [];
    
    bidders.forEach(bidder => {
      if (bidder.id === biddingBidderId) return;
      if (bidder.status === 'dropped') return;
      
      // Check if bidder should drop out (realistic: hit floor or margin too thin)
      if (shouldDropOut(bidder, newLeaderBid)) {
        setBidders(current => current.map(b => 
          b.id === bidder.id ? { ...b, status: 'dropped' as const } : b
        ));
        setEvents(current => [
          `${bidder.name} steigt aus der Auktion aus`,
          ...current.slice(0, 4)
        ]);
        return;
      }
      
      // Add some randomness to response delay
      const delayVariance = bidder.responseDelay * 0.3;
      const actualDelay = bidder.responseDelay + 
        (Math.random() - 0.5) * 2 * delayVariance;
      
      newReactions.push({
        bidderId: bidder.id,
        triggerTime: currentTime + actualDelay,
        executed: false
      });
    });
    
    setPendingReactions(prev => [...prev, ...newReactions]);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get current leader
  const getCurrentLeader = () => {
    return bidders.reduce((leader, bidder) => 
      bidder.currentBid < leader.currentBid ? bidder : leader
    );
  };

  // Simulation effect - Dynamic competitive bidding
  useEffect(() => {
    if (!isPlaying || !open) return;

    const interval = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = prev + 1;
        
        // Initial bid to start the auction
        if (newTime === 5) {
          const firstBidder = bidders.find(b => b.personality === 'aggressive');
          if (firstBidder) {
            const openingDrop = firstBidder.currentBid * (firstBidder.minDecrementPct + Math.random() * (firstBidder.maxDecrementPct - firstBidder.minDecrementPct));
            const newBid = Math.round((firstBidder.currentBid - openingDrop) / 1000) * 1000;
            
            setBidders(current => current.map(bidder => 
              bidder.id === firstBidder.id 
                ? { ...bidder, currentBid: newBid, lastActivity: 'Just now', status: 'bidding' }
                : { ...bidder, status: 'waiting' }
            ));
            
            setBids(current => [...current, {
              timestamp: newTime,
              bidder: firstBidder.id,
              amount: newBid,
              isLeader: true
            }]);
            
            setEvents(current => [
              `${firstBidder.name} eröffnet mit €${(newBid / 1000).toFixed(0)}k`,
              ...current.slice(0, 4)
            ]);
            
            setLastBidTime(newTime);
            triggerCompetitiveReactions(firstBidder.id, newBid, newTime);
          }
        }
        
        // Execute pending reactions
        setPendingReactions(current => {
          const updatedReactions = [...current];
          const currentLeader = bidders.reduce((leader, bidder) => 
            bidder.currentBid < leader.currentBid ? bidder : leader
          );
          
          updatedReactions.forEach(reaction => {
            if (!reaction.executed && newTime >= reaction.triggerTime) {
              const bidder = bidders.find(b => b.id === reaction.bidderId);
              
              if (bidder && bidder.status !== 'dropped') {
                // Only bid if not already the leader
                if (bidder.id !== currentLeader.id) {
                  const newBid = calculateCompetitiveBid(bidder, currentLeader.currentBid, newTime);
                  
                  // Only proceed if new bid is valid
                  if (newBid < bidder.currentBid && newBid >= bidder.floorPrice) {
                    setBidders(current => current.map(b => 
                      b.id === bidder.id 
                        ? { ...b, currentBid: newBid, lastActivity: 'Just now', status: 'bidding' }
                        : { ...b, status: 'waiting' }
                    ));
                    
                    setBids(current => [...current, {
                      timestamp: newTime,
                      bidder: bidder.id,
                      amount: newBid,
                      isLeader: newBid < currentLeader.currentBid
                    }]);
                    
                    const isNewLeader = newBid < currentLeader.currentBid;
                    
                    setEvents(current => [
                      `${bidder.name} bietet €${(newBid / 1000).toFixed(0)}k${isNewLeader ? ' 👑' : ''}`,
                      ...current.slice(0, 4)
                    ]);
                    
                    setLastBidTime(newTime);
                    
                    // Track bid count
                    setBidCounts(prev => ({
                      ...prev,
                      [bidder.id]: (prev[bidder.id] || 0) + 1
                    }));
                    
                    // Trigger new reactions
                    triggerCompetitiveReactions(bidder.id, newBid, newTime);
                  }
                }
              }
              
              reaction.executed = true;
            }
          });
          
          // Clean up executed reactions
          return updatedReactions.filter(r => !r.executed);
        });
        
        // Force bids for bidders who haven't bid yet (ensure minimum one bid per bidder)
        if (newTime > 90 && newTime < 110) { // Between 1:30 and 1:50
          const biddersWithoutBids = INITIAL_BIDDERS.filter(
            b => (bidCounts[b.id] || 0) === 0
          );
          
          if (biddersWithoutBids.length > 0) {
            const currentLeader = getCurrentLeader();
            biddersWithoutBids.forEach(bidderDef => {
              const bidder = bidders.find(b => b.id === bidderDef.id);
              if (bidder && bidder.id !== currentLeader.id) {
                const newBid = calculateCompetitiveBid(bidder, currentLeader.currentBid, newTime);
                
                if (newBid < bidder.currentBid && newBid >= bidder.floorPrice) {
                  setBidders(current => current.map(b => 
                    b.id === bidder.id 
                      ? { ...b, currentBid: newBid, lastActivity: 'Just now', status: 'bidding' }
                      : { ...b, status: 'waiting' }
                  ));
                  
                  setBids(current => [...current, {
                    timestamp: newTime,
                    bidder: bidder.id,
                    amount: newBid,
                    isLeader: newBid < currentLeader.currentBid
                  }]);
                  
                  const isNewLeader = newBid < currentLeader.currentBid;
                  
                  setEvents(current => [
                    `${bidder.name} bietet €${(newBid / 1000).toFixed(0)}k${isNewLeader ? ' 👑' : ''}`,
                    ...current.slice(0, 4)
                  ]);
                  
                  setLastBidTime(newTime);
                  
                  setBidCounts(prev => ({
                    ...prev,
                    [bidder.id]: (prev[bidder.id] || 0) + 1
                  }));
                  
                  triggerCompetitiveReactions(bidder.id, newBid, newTime);
                }
              }
            });
          }
        }
        
        // Anti-sniping logic
        if (newTime > totalDuration - 20 && newTime > lastBidTime && newTime - lastBidTime < 15) {
          if (!antiSnipingActive) {
            setAntiSnipingActive(true);
            setEvents(current => [
              'Anti-Sniping aktiviert! +2 Minuten',
              ...current.slice(0, 4)
            ]);
            setTimeout(() => setAntiSnipingActive(false), 3000);
          }
        }

        // Update phase
        if (newTime < 5) setPhase('setup');
        else if (newTime < 100) setPhase('active');
        else if (newTime < 120) setPhase('ending');
        else {
          setPhase('ended');
          setIsPlaying(false);
        }

        return newTime >= totalDuration ? totalDuration : newTime;
      });
    }, 1000 / speed);

    return () => clearInterval(interval);
  }, [isPlaying, speed, open, totalDuration, bidders, lastBidTime, antiSnipingActive]);

  // Chart data - Fixed to use actual initial values and only decrease
  const chartData = (() => {
    // Initialize with TRUE initial bid amounts from INITIAL_BIDDERS
    const bidderLastAmounts: Record<string, number> = {};
    INITIAL_BIDDERS.forEach(bidder => {
      bidderLastAmounts[bidder.id] = bidder.currentBid;
    });

    // Add initial data point at time 0
    const initialPoint = {
      time: '0:00',
      timestamp: 0,
      ...INITIAL_BIDDERS.reduce((acc, bidder) => {
        acc[bidder.id] = bidder.currentBid;
        return acc;
      }, {} as Record<string, number>)
    };

    // Generate chart data points only when actual bids occur
    const bidPoints = bids.map((bid) => {
      // Update only the bidding bidder's amount (must be lower in reverse auction)
      bidderLastAmounts[bid.bidder] = bid.amount;
      
      // Create data point with all current amounts
      const dataPoint: any = {
        time: `${Math.floor(bid.timestamp / 60)}:${(bid.timestamp % 60).toString().padStart(2, '0')}`,
        timestamp: bid.timestamp,
      };
      
      // Add each bidder's current amount (maintaining last known value)
      INITIAL_BIDDERS.forEach(bidder => {
        dataPoint[bidder.id] = bidderLastAmounts[bidder.id];
      });
      
      return dataPoint;
    });

    return [initialPoint, ...bidPoints];
  })();

  // Calculate average starting price
  const averageStartingPrice = INITIAL_BIDDERS.reduce(
    (sum, bidder) => sum + bidder.currentBid, 0
  ) / INITIAL_BIDDERS.length;

  const leader = getCurrentLeader();
  const progress = (currentTime / totalDuration) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[98vw] max-h-[96vh] overflow-y-auto p-3">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="h-5 w-5" />
            Kartellrechtsberatung lapco AG
          </DialogTitle>
        </DialogHeader>

        {/* Control Panel */}
        <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg mb-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={isPlaying ? "secondary" : "default"}
              onClick={() => setIsPlaying(!isPlaying)}
              disabled={phase === 'ended'}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            
            <Button size="sm" variant="outline" onClick={resetSimulation}>
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>

            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground">Speed:</span>
              {[1, 2, 5].map(s => (
                <Button
                  key={s}
                  size="sm"
                  variant={speed === s ? "default" : "outline"}
                  onClick={() => setSpeed(s)}
                  className="px-2"
                >
                  {s}x
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant={phase === 'active' ? 'default' : phase === 'ending' ? 'destructive' : 'secondary'}>
              {phase === 'setup' && 'Vorbereitung'}
              {phase === 'active' && 'LIVE'}
              {phase === 'ending' && 'Auslaufend'}
              {phase === 'ended' && 'Beendet'}
            </Badge>
            
            {antiSnipingActive && (
              <Badge variant="destructive" className="animate-pulse">
                Anti-Sniping Aktiv
              </Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4">
            {/* Timer and Progress */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Verbleibende Zeit: {formatTime(Math.max(0, totalDuration - currentTime))}
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">
                    {formatTime(currentTime)} / {formatTime(totalDuration)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Progress value={progress} className="h-2" />
              </CardContent>
            </Card>

            {/* Price Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4" />
                  Preisentwicklung
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis 
                        domain={['dataMin - 10000', 'dataMax + 10000']}
                        tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                      />
                      <Tooltip 
                        formatter={(value: any) => [formatCurrency(value), '']}
                        labelFormatter={(label) => `Zeit: ${label}`}
                      />
                      <Legend />
                      {bidders.map(bidder => (
                        <Line
                          key={bidder.id}
                          type="stepAfter"
                          dataKey={bidder.id}
                          stroke={bidder.color}
                          strokeWidth={bidder.id === leader.id ? 3 : 2}
                          name={bidder.name}
                          connectNulls={false}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Current Standing */}
            <Card>
              <CardHeader>
                <CardTitle>Aktueller Stand</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bidders
                    .sort((a, b) => a.currentBid - b.currentBid)
                    .map((bidder, index) => (
                    <div key={bidder.id} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                          style={{ backgroundColor: bidder.color }}
                        >
                          {bidder.avatar}
                        </div>
                        <div>
                          <div className="font-medium">{bidder.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {bidder.lastActivity}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">
                          {formatCurrency(bidder.currentBid)}
                        </div>
                        <Badge variant={index === 0 ? 'default' : 'secondary'}>
                          #{index + 1}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-3">
            {/* Key Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Kennzahlen
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4">
                <div>
                  <div className="text-sm text-muted-foreground">Führendes Gebot</div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(leader.currentBid)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {leader.name}
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <div className="text-sm text-muted-foreground">Aktive Bieter</div>
                  <div className="text-xl font-bold">
                    {bidders.filter(b => b.status !== 'waiting' && b.status !== 'dropped').length} / {bidders.length}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Gesamte Gebote</div>
                  <div className="text-xl font-bold">{bids.length}</div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Preisreduktion</div>
                  <div className="text-xl font-bold text-green-600">
                    -{formatCurrency(averageStartingPrice - leader.currentBid)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Activity Feed */}
            <Card>
              <CardHeader>
                <CardTitle>Live Activity</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {events.length === 0 ? (
                    <div className="text-sm text-muted-foreground text-center py-4">
                      Warten auf Auktionsstart...
                    </div>
                  ) : (
                    events.map((event, index) => (
                      <div key={index} className="text-sm p-2 bg-muted/30 rounded text-center">
                        {event}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Demo Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Demo Information</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground space-y-1 p-4">
                <p>Diese Simulation zeigt eine typische Reverse Auction mit realistischer Bieterdynamik.</p>
                <p><strong>Szenario:</strong> Kartellrechtsberatung für lapco AG</p>
                <p><strong>Dynamik:</strong> Bieter reagieren kompetitiv aufeinander mit unterschiedlichen Strategien</p>
                <p><strong>Persönlichkeiten:</strong> Aggressiv, Strategisch, Konservativ</p>
                <p><strong>Anti-Sniping:</strong> Automatische Verlängerung bei Last-Minute-Geboten</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}