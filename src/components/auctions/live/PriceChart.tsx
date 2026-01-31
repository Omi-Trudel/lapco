import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import type { ChartDataPoint, Bidder, Auction } from "@/pages/LiveAuction";

interface PriceChartProps {
  data: ChartDataPoint[];
  bidders: Bidder[];
  auction: Auction;
}

export const PriceChart = ({ data, bidders, auction }: PriceChartProps) => {
  const { t, i18n } = useTranslation(['auctions', 'common']);
  const [hiddenBidders, setHiddenBidders] = useState<Set<string>>(new Set());
  const [autoScroll, setAutoScroll] = useState(true);

  const formatTime = (timeMs: number) => {
    const totalSeconds = Math.floor(timeMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatPrice = (price: number) => {
    return `€${(price / 1000).toFixed(0)}k`;
  };

  const formatTooltipPrice = (price: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const toggleBidderVisibility = (bidderId: string) => {
    const newHidden = new Set(hiddenBidders);
    if (newHidden.has(bidderId)) {
      newHidden.delete(bidderId);
    } else {
      newHidden.add(bidderId);
    }
    setHiddenBidders(newHidden);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    return (
      <div className="bg-card border rounded-lg p-3 shadow-lg">
        <p className="font-medium mb-2">{t('auctions:chart.time')}: {formatTime(label)}</p>
        {payload.map((entry: any, index: number) => {
          const bidder = bidders.find(b => b.id === entry.dataKey);
          if (!bidder) return null;
          
          return (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm">
                {bidder.name}: {formatTooltipPrice(entry.value)}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const getCurrentPrices = () => {
    if (!data.length) return {};
    const latestData = data[data.length - 1];
    const prices: { [key: string]: number } = {};
    
    bidders.forEach(bidder => {
      prices[bidder.id] = latestData[bidder.id] as number;
    });
    
    return prices;
  };

  const leader = (() => {
    const prices = getCurrentPrices();
    let leaderId = '';
    let lowestPrice = Infinity;
    
    Object.entries(prices).forEach(([bidderId, price]) => {
      if (price < lowestPrice) {
        lowestPrice = price;
        leaderId = bidderId;
      }
    });
    
    return bidders.find(b => b.id === leaderId);
  })();

  const CustomLegend = () => (
    <div className="flex flex-wrap gap-4 mt-4">
      {bidders.map(bidder => {
        const isHidden = hiddenBidders.has(bidder.id);
        const currentPrice = getCurrentPrices()[bidder.id];
        const isLeader = leader?.id === bidder.id;
        
        return (
          <Button
            key={bidder.id}
            variant={isHidden ? "outline" : "secondary"}
            size="sm"
            onClick={() => toggleBidderVisibility(bidder.id)}
            className={`flex items-center gap-2 ${isLeader ? 'ring-2 ring-yellow-400' : ''}`}
          >
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: isHidden ? '#ccc' : bidder.color }}
            />
            <span className={isHidden ? 'line-through' : ''}>
              {bidder.name}
            </span>
            {currentPrice && (
              <span className="font-mono text-xs">
                {formatPrice(currentPrice)}
              </span>
            )}
            {isLeader && <span className="text-yellow-600">👑</span>}
          </Button>
        );
      })}
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{t('auctions:chart.livePriceProgress')} - {auction.project_name}</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAutoScroll(!autoScroll)}
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              {t('auctions:chart.autoScroll')}: {autoScroll ? t('auctions:chart.on') : t('auctions:chart.off')}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="time"
                type="number"
                scale="linear"
                domain={['dataMin', autoScroll ? 'dataMax' : 'dataMax']}
                tickFormatter={formatTime}
                label={{ value: t('auctions:chart.time'), position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                domain={['dataMin - 50000', 'dataMax + 50000']}
                tickFormatter={formatPrice}
                label={{ value: t('auctions:chart.price'), angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {bidders.map(bidder => (
                <Line
                  key={bidder.id}
                  type="stepAfter"
                  dataKey={bidder.id}
                  stroke={bidder.color}
                  strokeWidth={hiddenBidders.has(bidder.id) ? 0 : 3}
                  dot={{ 
                    fill: bidder.color, 
                    strokeWidth: 2, 
                    r: hiddenBidders.has(bidder.id) ? 0 : 4 
                  }}
                  activeDot={{ 
                    r: 6, 
                    fill: bidder.color,
                    stroke: '#fff',
                    strokeWidth: 2
                  }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <CustomLegend />
      </CardContent>
    </Card>
  );
};
