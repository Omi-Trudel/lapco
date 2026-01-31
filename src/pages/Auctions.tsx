import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { AuctionSetup } from "@/components/auctions/AuctionSetup";
import { AuctionLobby } from "@/components/auctions/AuctionLobby";
import { BidderConsole } from "@/components/auctions/BidderConsole";
import { ComparisonView } from "@/components/auctions/ComparisonView";
import { ActivityFeed } from "@/components/auctions/ActivityFeed";
import { AuctionExport } from "@/components/auctions/AuctionExport";
import { AuctionSimulationDemo } from "@/components/auctions/AuctionSimulationDemo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export default function Auctions() {
  const { t } = useTranslation(['auctions', 'common']);
  const [activeTab, setActiveTab] = useState("setup");
  const [auctionData, setAuctionData] = useState(null);
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className="flex min-h-screen bg-gradient-subtle">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-foreground">{t('auctions:title')}</h1>
              <p className="text-muted-foreground">{t('auctions:subtitle')}</p>
              <div className="mt-4">
                <Button 
                  onClick={() => setShowDemo(true)}
                  className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                >
                  🔴 {t('auctions:viewLiveDemo')}
                </Button>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="setup">{t('auctions:tabs.setup')}</TabsTrigger>
                <TabsTrigger value="lobby">{t('auctions:tabs.lobby')}</TabsTrigger>
                <TabsTrigger value="bidder">{t('auctions:tabs.bidders')}</TabsTrigger>
                <TabsTrigger value="comparison">{t('auctions:tabs.comparison')}</TabsTrigger>
                <TabsTrigger value="activity">{t('auctions:tabs.activity')}</TabsTrigger>
                <TabsTrigger value="export">{t('auctions:tabs.export')}</TabsTrigger>
              </TabsList>

              <TabsContent value="setup">
                <AuctionSetup onAuctionCreate={setAuctionData} />
              </TabsContent>

              <TabsContent value="lobby">
                <AuctionLobby auctionData={auctionData} />
              </TabsContent>

              <TabsContent value="bidder">
                <BidderConsole auctionData={auctionData} />
              </TabsContent>

              <TabsContent value="comparison">
                <ComparisonView auctionData={auctionData} />
              </TabsContent>

              <TabsContent value="activity">
                <ActivityFeed auctionData={auctionData} />
              </TabsContent>

              <TabsContent value="export">
                <AuctionExport auctionData={auctionData} />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
      
      <AuctionSimulationDemo 
        open={showDemo} 
        onOpenChange={setShowDemo} 
      />
    </div>
  );
}
