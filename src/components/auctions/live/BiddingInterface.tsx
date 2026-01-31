import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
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
import { toast } from "@/hooks/use-toast";
import { 
  formatDuration, 
  formatCurrency 
} from "@/domain/shared";
import { 
  isAuctionActive as checkAuctionActive, 
  isInAntiSnipingWindow as checkAntiSniping,
  calculateSuggestedBid
} from "@/domain/auctions";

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
  const { t } = useTranslation(['auctions', 'common']);
  const [bidAmount, setBidAmount] = useState("");
  const [bidNote, setBidNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validation, setValidation] = useState<BidValidationResult | null>(null);
  const [showValidation, setShowValidation] = useState(false);

  // Use domain functions for auction logic
  const minimumDecrement = auction?.minimum_bid_decrement || 1000;
  const suggestedBid = calculateSuggestedBid(currentLowestPrice, minimumDecrement);
  const auctionActive = checkAuctionActive(auction?.current_phase);
  const inAntiSnipingWindow = checkAntiSniping(timeRemaining, auction?.anti_sniping_window_min);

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

      // Handle notifications in UI layer (service no longer has toast)
      if (result.success) {
        toast({
          title: t('auctions:bidding.bidSuccess'),
          description: t('auctions:bidding.bidSuccessDesc', { amount: formatCurrency(amount) }),
        });

        if (result.extended) {
          toast({
            title: t('auctions:live.auctionExtended'),
            description: t('auctions:live.auctionExtendedDesc'),
          });
        }

        setBidAmount("");
        setBidNote("");
        setValidation(null);
        setShowValidation(false);
        onBidSubmitted();
      } else {
        toast({
          title: t('auctions:bidding.bidRejected'),
          description: result.message || t('auctions:bidding.bidRejectedDesc'),
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error submitting bid:', error);
      toast({
        title: t('auctions:bidding.bidError'),
        description: t('auctions:bidding.bidErrorDesc'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isConnected) {
    return (
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            {t('auctions:bidding.connectionLost')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('auctions:bidding.connectionLostDesc')}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!auctionActive) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:bidding.auctionNotActive')}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('auctions:bidding.auctionNotActiveDesc')} {auction?.current_phase || t('auctions:timer.phases.unknown')}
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
            {t('auctions:bidding.submitNewBid')}
          </CardTitle>
          <div className="flex items-center gap-2">
            {inAntiSnipingWindow && (
              <Badge variant="destructive" className="animate-pulse">
                <Clock className="h-3 w-3 mr-1" />
                {t('auctions:bidding.antiSniping')}
              </Badge>
            )}
            <Badge variant="outline">
              <Clock className="h-3 w-3 mr-1" />
              {formatDuration(timeRemaining)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Status */}
        <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
          <div>
            <Label className="text-xs text-muted-foreground">{t('auctions:bidding.currentLowestPrice')}</Label>
            <p className="text-lg font-semibold">{formatCurrency(currentLowestPrice)}</p>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{t('auctions:bidding.minimumDecrement')}</Label>
            <p className="text-lg font-semibold">{formatCurrency(minimumDecrement)}</p>
          </div>
        </div>

        <Separator />

        {/* Bid Input */}
        <div className="space-y-3">
          <div>
            <Label htmlFor="bidAmount">{t('auctions:bidding.yourBid')}</Label>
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
                {t('auctions:bidding.suggestion')}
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
            <Label htmlFor="bidNote">{t('auctions:bidding.optionalNote')}</Label>
            <Textarea
              id="bidNote"
              value={bidNote}
              onChange={(e) => setBidNote(e.target.value)}
              placeholder={t('auctions:bidding.notePlaceholder')}
              maxLength={200}
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {bidNote.length}/200 {t('auctions:bidding.characters')}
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
            t('auctions:bidding.submittingBid')
          ) : (
            t('auctions:bidding.submitBidFor', { amount: bidAmount ? formatCurrency(parseFloat(bidAmount)) : '...' })
          )}
        </Button>

        {/* Warning for anti-sniping */}
        {inAntiSnipingWindow && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t('auctions:bidding.antiSnipingWarning')}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
