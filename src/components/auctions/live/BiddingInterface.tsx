import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LiveBiddingService, BidValidationResult } from "@/services/liveBiddingService";
import { AlertCircle, Clock, TrendingDown, Zap } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface BiddingInterfaceProps {
  auction: any;
  bidder: any;
  currentLowestPrice: number;
  timeRemaining: number;
  isConnected: boolean;
  onBidSubmitted: () => void;
}

export function BiddingInterface({ 
  auction, 
  bidder, 
  currentLowestPrice, 
  timeRemaining, 
  isConnected,
  onBidSubmitted 
}: BiddingInterfaceProps) {
  const [bidAmount, setBidAmount] = useState("");
  const [bidNote, setBidNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validation, setValidation] = useState<BidValidationResult | null>(null);
  const [showValidation, setShowValidation] = useState(false);

  const minimumDecrement = auction?.minimum_bid_decrement || 1000;
  const suggestedBid = currentLowestPrice - minimumDecrement;

  useEffect(() => {
    if (bidAmount && parseFloat(bidAmount) > 0) {
      validateBidAmount(parseFloat(bidAmount));
    } else {
      setValidation(null);
      setShowValidation(false);
    }
  }, [bidAmount, currentLowestPrice]);

  const validateBidAmount = async (amount: number) => {
    if (!auction?.id || !bidder?.id) return;

    const result = await LiveBiddingService.validateBid(
      auction.id,
      bidder.id,
      amount
    );

    setValidation(result);
    setShowValidation(true);
  };

  const handleSubmitBid = async () => {
    if (!auction?.id || !bidder?.id || !bidAmount) return;

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await LiveBiddingService.submitBid(
        auction.id,
        bidder.id,
        amount,
        bidNote.trim() || undefined
      );

      if (result.success) {
        setBidAmount("");
        setBidNote("");
        setValidation(null);
        setShowValidation(false);
        onBidSubmitted();
      }
    } catch (error) {
      console.error('Error submitting bid:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const isAuctionActive = auction?.current_phase === 'active';
  const isInAntiSnipingWindow = timeRemaining <= (auction?.anti_sniping_window_min * 60 || 300);

  if (!isConnected) {
    return (
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Verbindung unterbrochen
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Sie sind nicht mit der Auktion verbunden. Bitte laden Sie die Seite neu.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!isAuctionActive) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Auktion nicht aktiv</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Die Auktion ist derzeit nicht aktiv. Status: {auction?.current_phase || 'Unbekannt'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Neues Gebot abgeben
          </CardTitle>
          <div className="flex items-center gap-2">
            {isInAntiSnipingWindow && (
              <Badge variant="destructive" className="animate-pulse">
                <Clock className="h-3 w-3 mr-1" />
                Anti-Sniping
              </Badge>
            )}
            <Badge variant="outline">
              <Clock className="h-3 w-3 mr-1" />
              {formatTime(timeRemaining)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
          <div>
            <Label className="text-xs text-muted-foreground">Aktuell niedrigster Preis</Label>
            <p className="text-lg font-semibold">{formatPrice(currentLowestPrice)}</p>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Mindest-Unterschreitung</Label>
            <p className="text-lg font-semibold">{formatPrice(minimumDecrement)}</p>
          </div>
        </div>

        <Separator />

        {/* Bid Input */}
        <div className="space-y-3">
          <div>
            <Label htmlFor="bidAmount">Ihr Gebot (EUR)</Label>
            <div className="relative">
              <Input
                id="bidAmount"
                type="number"
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                placeholder={`z.B. ${suggestedBid.toLocaleString()}`}
                className="text-lg font-semibold"
                disabled={isSubmitting}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs"
                onClick={() => setBidAmount(suggestedBid.toString())}
                disabled={isSubmitting}
              >
                <TrendingDown className="h-3 w-3 mr-1" />
                Vorschlag
              </Button>
            </div>
          </div>

          {/* Validation Message */}
          {showValidation && validation && (
            <Alert variant={validation.valid ? "default" : "destructive"}>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {validation.message}
              </AlertDescription>
            </Alert>
          )}

          <div>
            <Label htmlFor="bidNote">Optionale Notiz</Label>
            <Textarea
              id="bidNote"
              value={bidNote}
              onChange={(e) => setBidNote(e.target.value)}
              placeholder="Interne Notiz zu diesem Gebot..."
              maxLength={200}
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {bidNote.length}/200 Zeichen
            </p>
          </div>
        </div>

        <Separator />

        {/* Submit Button */}
        <Button
          onClick={handleSubmitBid}
          disabled={
            isSubmitting || 
            !bidAmount || 
            parseFloat(bidAmount) <= 0 || 
            (validation && !validation.valid)
          }
          className="w-full"
          size="lg"
        >
          {isSubmitting ? (
            "Gebot wird übermittelt..."
          ) : (
            `Gebot über ${bidAmount ? formatPrice(parseFloat(bidAmount)) : '...'} abgeben`
          )}
        </Button>

        {/* Warning for anti-sniping */}
        {isInAntiSnipingWindow && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Sie befinden sich im Anti-Sniping-Zeitfenster. 
              Ein Gebot kann zu einer Verlängerung der Auktion führen.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}