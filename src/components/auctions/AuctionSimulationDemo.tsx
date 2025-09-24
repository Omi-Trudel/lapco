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
  status: 'online' | 'bidding' | 'waiting';
  avatar: string;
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
    id: 'steinberg',
    name: 'Steinberg & Associates',
    color: '#3B82F6',
    currentBid: 520000,
    lastActivity: 'Just now',
    status: 'online',
    avatar: 'SA'
  },
  {
    id: 'meridian',
    name: 'Meridian Legal Partners',
    color: '#10B981',
    currentBid: 515000,
    lastActivity: '30s ago',
    status: 'waiting',
    avatar: 'ML'
  },
  {
    id: 'northpoint',
    name: 'Northpoint Chambers',
    color: '#F59E0B',
    currentBid: 510000,
    lastActivity: '1m ago',
    status: 'waiting',
    avatar: 'NC'
  }
];

const DEMO_SCRIPT: AuctionEvent[] = [
  { time: 5, type: 'bid', bidder: 'meridian', amount: 505000, message: 'Meridian Legal Partners senkt auf: €505,000' },
  { time: 12, type: 'bid', bidder: 'steinberg', amount: 505000, message: 'Steinberg & Associates senkt auf: €505,000' },
  { time: 18, type: 'leader_change', bidder: 'meridian', message: 'Meridian übernimmt die Führung!' },
  { time: 25, type: 'bid', bidder: 'northpoint', amount: 500000, message: 'Northpoint Chambers senkt auf: €500,000' },
  { time: 35, type: 'bid', bidder: 'meridian', amount: 490000, message: 'Meridian Legal Partners: €490,000' },
  { time: 45, type: 'bid', bidder: 'steinberg', amount: 485000, message: 'Steinberg & Associates: €485,000' },
  { time: 55, type: 'bid', bidder: 'northpoint', amount: 480000, message: 'Northpoint Chambers: €480,000' },
  { time: 65, type: 'leader_change', bidder: 'northpoint', message: 'Neue Führung: Northpoint Chambers!' },
  { time: 75, type: 'bid', bidder: 'meridian', amount: 475000, message: 'Meridian Legal Partners: €475,000' },
  { time: 85, type: 'extension', message: 'Anti-Sniping aktiviert! +2 Minuten hinzugefügt' },
  { time: 90, type: 'bid', bidder: 'steinberg', amount: 470000, message: 'Steinberg & Associates: €470,000' },
  { time: 110, type: 'leader_change', bidder: 'steinberg', message: 'Steinberg übernimmt die Führung!' },
  { time: 120, type: 'bid', bidder: 'meridian', amount: 460000, message: 'Meridian Legal Partners: €460,000' }
];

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

  // Reset simulation
  const resetSimulation = () => {
    setCurrentTime(0);
    setIsPlaying(false);
    setBidders(INITIAL_BIDDERS);
    setBids([]);
    setEvents([]);
    setPhase('setup');
    setAntiSnipingActive(false);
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

  // Simulation effect
  useEffect(() => {
    if (!isPlaying || !open) return;

    const interval = setInterval(() => {
      setCurrentTime(prev => {
        const newTime = prev + 1;
        
        // Check for scripted events
        const currentEvents = DEMO_SCRIPT.filter(event => event.time === newTime);
        
        currentEvents.forEach(event => {
          if (event.type === 'bid' && event.bidder && event.amount) {
            setBidders(current => current.map(bidder => 
              bidder.id === event.bidder 
                ? { ...bidder, currentBid: event.amount!, lastActivity: 'Just now', status: 'bidding' }
                : { ...bidder, status: 'waiting' }
            ));
            
            setBids(current => [...current, {
              timestamp: newTime,
              bidder: event.bidder!,
              amount: event.amount!,
              isLeader: true
            }]);
          }
          
          if (event.type === 'extension') {
            setAntiSnipingActive(true);
            setTimeout(() => setAntiSnipingActive(false), 3000);
          }
          
          setEvents(current => [event.message, ...current.slice(0, 4)]);
        });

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
  }, [isPlaying, speed, open, totalDuration]);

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

  const leader = getCurrentLeader();
  const progress = (currentTime / totalDuration) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[98vw] max-h-[96vh] overflow-y-auto p-3">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="h-5 w-5" />
            Live Auction Demo - Kartellrechtsberatung Deutsche Bank AG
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
                    {bidders.filter(b => b.status !== 'waiting').length} / {bidders.length}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Gesamte Gebote</div>
                  <div className="text-xl font-bold">{bids.length}</div>
                </div>
                
                <div>
                  <div className="text-sm text-muted-foreground">Preisreduktion</div>
                  <div className="text-xl font-bold text-green-600">
                    -{formatCurrency(520000 - leader.currentBid)}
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
                <p>Diese Simulation zeigt eine typische Reverse Auction für Rechtsdienstleistungen.</p>
                <p><strong>Szenario:</strong> Kartellrechtsberatung für die Deutsche Bank AG</p>
                <p><strong>Teilnehmer:</strong> Steinberg & Associates, Meridian Legal Partners, Northpoint Chambers</p>
                <p><strong>Logik:</strong> Jeder Bieter senkt nur sein eigenes vorheriges Gebot</p>
                <p><strong>Anti-Sniping:</strong> Automatische Verlängerung bei Last-Minute-Geboten</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}