import { useTranslation } from "react-i18next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, TrendingDown, TrendingUp, Users, Bell, Award } from "lucide-react";

interface ActivityFeedProps {
  auctionData: any;
}

export function ActivityFeed({ auctionData }: ActivityFeedProps) {
  const { t, i18n } = useTranslation(['auctions', 'common']);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat(i18n.language === 'de' ? 'de-DE' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Mock activity data
  const activities = [
    {
      id: 1,
      type: "bid_update",
      firm: "Firma A",
      action: t('auctions:activityFeed.bidReduced') + " 5%",
      amount: 89000,
      previousAmount: 93000,
      timestamp: "vor 23 Sekunden",
      rank: 1,
      phase: null
    },
    {
      id: 2,
      type: "rank_change",
      firm: "Firma B",
      action: t('auctions:activityFeed.rankChanged'),
      newRank: 2,
      oldRank: 1,
      timestamp: "vor 1 Minute",
      amount: 92000
    },
    {
      id: 3,
      type: "phase_bid",
      firm: "Firma C",
      action: t('auctions:activityFeed.phaseAdjusted', { phase: 'Verhandlung' }),
      amount: 19000,
      previousAmount: 20000,
      timestamp: "vor 2 Minuten",
      phase: "Verhandlung"
    },
    {
      id: 4,
      type: "time_extension",
      action: t('auctions:activityFeed.auctionExtended'),
      timestamp: "vor 3 Minuten",
      reason: t('auctions:activityFeed.bidInLastMinutes')
    },
    {
      id: 5,
      type: "participant_join",
      firm: "Firma D",
      action: t('auctions:activityFeed.joinedAuction'),
      timestamp: "vor 8 Minuten"
    },
    {
      id: 6,
      type: "bid_update",
      firm: "Firma B",
      action: t('auctions:activityFeed.bidReduced') + " 3%",
      amount: 92000,
      previousAmount: 95000,
      timestamp: "vor 12 Minuten",
      rank: 2
    },
    {
      id: 7,
      type: "auction_start",
      action: t('auctions:activityFeed.auctionStarted'),
      timestamp: "vor 45 Minuten"
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "bid_update":
        return <TrendingDown className="h-4 w-4 text-accent" />;
      case "rank_change":
        return <Award className="h-4 w-4 text-warning" />;
      case "phase_bid":
        return <TrendingUp className="h-4 w-4 text-primary" />;
      case "time_extension":
        return <Clock className="h-4 w-4 text-destructive" />;
      case "participant_join":
        return <Users className="h-4 w-4 text-muted-foreground" />;
      case "auction_start":
        return <Bell className="h-4 w-4 text-primary" />;
      default:
        return <Bell className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "bid_update":
        return "border-l-accent";
      case "rank_change":
        return "border-l-warning";
      case "phase_bid":
        return "border-l-primary";
      case "time_extension":
        return "border-l-destructive";
      case "participant_join":
        return "border-l-muted-foreground";
      case "auction_start":
        return "border-l-primary";
      default:
        return "border-l-muted-foreground";
    }
  };

  if (!auctionData) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            {t('auctions:activityFeed.noActiveAuction')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Live Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-8 w-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">32</p>
                <p className="text-xs text-muted-foreground">{t('auctions:activityFeed.totalBids')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-8 w-8 text-destructive" />
              <div>
                <p className="text-2xl font-bold">3</p>
                <p className="text-xs text-muted-foreground">{t('auctions:activityFeed.extensions')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Award className="h-8 w-8 text-warning" />
              <div>
                <p className="text-2xl font-bold">8</p>
                <p className="text-xs text-muted-foreground">{t('auctions:activityFeed.rankChanges')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:activityFeed.liveActivityFeed')}</CardTitle>
          <CardDescription>
            {t('auctions:activityFeed.liveActivityDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-3">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className={`border-l-4 pl-4 pb-3 ${getActivityColor(activity.type)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="mt-1">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          {activity.firm && (
                            <Badge variant="outline" className="text-xs">
                              {activity.firm}
                            </Badge>
                          )}
                          <span className="text-sm font-medium">
                            {activity.action}
                          </span>
                        </div>
                        
                        {activity.amount && (
                          <div className="text-sm text-muted-foreground">
                            {activity.previousAmount && (
                              <>
                                <span className="line-through">
                                  {formatCurrency(activity.previousAmount)}
                                </span>
                                {" → "}
                              </>
                            )}
                            <span className="font-medium text-foreground">
                              {formatCurrency(activity.amount)}
                            </span>
                            {activity.previousAmount && (
                              <span className="text-accent ml-2">
                                (-{formatCurrency(activity.previousAmount - activity.amount)})
                              </span>
                            )}
                          </div>
                        )}

                        {activity.type === "rank_change" && (
                          <div className="text-sm text-muted-foreground">
                            {t('auctions:bidderConsole.rank')} #{activity.oldRank} → #{activity.newRank}
                          </div>
                        )}

                        {activity.phase && (
                          <div className="text-sm text-muted-foreground">
                            {t('auctions:activityFeed.phase')}: {activity.phase}
                          </div>
                        )}

                        {activity.reason && (
                          <div className="text-sm text-muted-foreground">
                            {t('auctions:activityFeed.reason')}: {activity.reason}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                      {activity.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Real-time Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>{t('auctions:activityFeed.systemNotifications')}</CardTitle>
          <CardDescription>
            {t('auctions:activityFeed.systemNotificationsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 bg-destructive-soft border border-destructive/20 rounded-lg">
              <Clock className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">{t('auctions:activityFeed.timeExtensionActive')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('auctions:activityFeed.timeExtensionDesc')}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-accent-soft border border-accent/20 rounded-lg">
              <TrendingDown className="h-5 w-5 text-accent" />
              <div>
                <p className="font-medium text-accent">{t('auctions:activityFeed.newLow')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('auctions:activityFeed.newLowDesc', { firm: 'Firma A', amount: formatCurrency(89000) })}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-warning-soft border border-warning/20 rounded-lg">
              <Award className="h-5 w-5 text-warning" />
              <div>
                <p className="font-medium text-warning">{t('auctions:activityFeed.rankChange')}</p>
                <p className="text-sm text-muted-foreground">
                  {t('auctions:activityFeed.rankChangeDesc', { firm1: 'Firma A', firm2: 'Firma B' })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
