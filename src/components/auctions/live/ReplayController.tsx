import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, RotateCcw, FastForward, Rewind } from "lucide-react";
import { PriceChart } from "./PriceChart";
import type { Bid, Bidder, Auction, ChartDataPoint } from "@/pages/LiveAuction";

interface ReplayControllerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bids: Bid[];
  bidders: Bidder[];
  auction: Auction;
}

export const ReplayController = ({ open, onOpenChange, bids, bidders, auction }: ReplayControllerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [replayData, setReplayData] = useState<ChartDataPoint[]>([]);

  const maxSteps = bids.length;
  
  useEffect(() => {
    if (!open) {
      setIsPlaying(false);
      setCurrentStep(0);
      return;
    }
    
    generateReplayData();
  }, [open, currentStep, bids, bidders, auction]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentStep < maxSteps) {
      interval = setInterval(() => {
        setCurrentStep(prev => {
          const next = prev + 1;
          if (next >= maxSteps) {
            setIsPlaying(false);
            return prev;
          }
          return next;
        });
      }, 1000 / playbackSpeed);
    }
    
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, maxSteps, playbackSpeed]);

  const generateReplayData = () => {
    if (!auction || !bidders.length) return;

    const startTime = new Date(auction.start_time).getTime();
    const data: ChartDataPoint[] = [];
    
    // Create bidder price tracking
    const bidderPrices: { [key: string]: number } = {};
    bidders.forEach(bidder => {
      bidderPrices[bidder.id] = bidder.initial_price;
    });

    // Add initial data point
    const initialPoint: ChartDataPoint = {
      time: 0,
      timestamp: auction.start_time
    };
    
    bidders.forEach(bidder => {
      initialPoint[bidder.id] = bidder.initial_price;
    });
    data.push(initialPoint);

    // Process bids up to current step
    const bidsToShow = bids.slice(0, currentStep);
    
    bidsToShow.forEach(bid => {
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

    setReplayData(data);
  };

  const handlePlay = () => {
    if (currentStep >= maxSteps) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
  };

  const handleStepChange = (value: number[]) => {
    setCurrentStep(value[0]);
    setIsPlaying(false);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('de-DE', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getCurrentBid = () => {
    return currentStep > 0 ? bids[currentStep - 1] : null;
  };

  const getCurrentBidder = () => {
    const bid = getCurrentBid();
    return bid ? bidders.find(b => b.id === bid.bidder_id) : null;
  };

  const speedOptions = [0.25, 0.5, 1, 2, 4];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Auktions-Replay</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Replay Chart */}
          <div className="h-[400px]">
            <PriceChart 
              data={replayData}
              bidders={bidders}
              auction={auction}
            />
          </div>
          
          {/* Controls */}
          <div className="space-y-4 p-4 bg-secondary/20 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={isPlaying ? handlePause : handlePlay}
                  disabled={currentStep >= maxSteps && !isPlaying}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                
                <Button variant="outline" size="sm" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center gap-1 ml-4">
                  <span className="text-sm text-muted-foreground">Geschwindigkeit:</span>
                  <div className="flex gap-1">
                    {speedOptions.map(speed => (
                      <Button
                        key={speed}
                        variant={playbackSpeed === speed ? "default" : "outline"}
                        size="sm"
                        onClick={() => setPlaybackSpeed(speed)}
                        className="px-2 py-1 text-xs"
                      >
                        {speed}x
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-muted-foreground">
                Schritt {currentStep} von {maxSteps}
              </div>
            </div>
            
            {/* Progress Slider */}
            <div className="space-y-2">
              <Slider
                value={[currentStep]}
                onValueChange={handleStepChange}
                max={maxSteps}
                min={0}
                step={1}
                className="w-full"
              />
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Start</span>
                <span>Ende</span>
              </div>
            </div>
            
            {/* Current Bid Info */}
            {getCurrentBid() && getCurrentBidder() && (
              <div className="flex items-center justify-between p-3 bg-card rounded-lg border">
                <div>
                  <div className="font-semibold">
                    Aktuelles Gebot: {getCurrentBidder()?.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatTime(getCurrentBid()!.created_at)}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-mono font-bold text-lg">
                    €{getCurrentBid()!.price_eur.toLocaleString()}
                  </div>
                  {getCurrentBid()!.note && (
                    <div className="text-xs text-muted-foreground">
                      {getCurrentBid()!.note}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};