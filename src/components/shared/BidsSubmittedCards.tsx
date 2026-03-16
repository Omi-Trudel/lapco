import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "react-i18next";
import { 
  Target, 
  Calendar, 
  Building2, 
  Eye, 
  Users, 
  CheckCircle 
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

interface BidsSubmittedItem {
  id: string;
  status: "ready_for_auction" | "sent" | "pending" | "closed" | "open" | "awarded";
  step_data?: any;
  current_step?: number;
  created_at: string;
  mandate?: {
    id: string;
    title: string;
    description?: string;
    matter_type?: string;
  } | null;
  invitation_stats?: {
    invited_count: number;
    submitted_count: number;
    conflicted_count: number;
  };
}

interface BidsSubmittedCardsProps {
  items: BidsSubmittedItem[];
  title?: string;
  onViewItem?: (item: BidsSubmittedItem) => void;
  onAuctionClick?: (item: BidsSubmittedItem) => void;
  showSeparator?: boolean;
}

export function BidsSubmittedCards({ 
  items, 
  title,
  onViewItem,
  onAuctionClick,
  showSeparator = true 
}: BidsSubmittedCardsProps) {
  const { t } = useTranslation('common');

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { label: t('statusOpen'), variant: "outline" as const, color: "text-orange-600" },
      sent: { label: t('sent'), variant: "default" as const, color: "text-green-600" },
      pending: { label: t('pending'), variant: "secondary" as const, color: "text-blue-600" },
      closed: { label: t('closed'), variant: "outline" as const, color: "text-gray-600" },
      ready_for_auction: { label: t('auctionReady'), variant: "default" as const, color: "text-emerald-600" }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.open;
  };

  const getCompletionPercentage = (stepData: any, currentStep: number) => {
    const totalSteps = 6;
    return Math.round((currentStep / totalSteps) * 100);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd.MM.yyyy", { locale: de });
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-emerald-600 flex items-center gap-2">
        <Target className="h-5 w-5" />
        {title || t('rfpsClosed')} ({items.length})
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => {
          const statusConfig = getStatusBadge(item.status);
          const completion = getCompletionPercentage(item.step_data, item.current_step || 6);
          const stepData = item.step_data || {};
          const stats = item.invitation_stats || { invited_count: 0, submitted_count: 0, conflicted_count: 0 };
          
          return (
            <Card key={item.id} className="shadow-card hover:shadow-lg transition-shadow border-emerald-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg text-foreground line-clamp-2">
                      {stepData.summary?.title || item.mandate?.title || t('untitledRfp')}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {item.mandate?.title}
                    </p>
                  </div>
                  <Badge variant={statusConfig.variant} className="bg-emerald-100 text-emerald-800">
                    {statusConfig.label}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{t('progress')}</span>
                    <span className="font-medium">{completion}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-300 ease-out"
                      style={{ width: `${completion}%` }}
                    />
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Building2 className="h-3 w-3" />
                    <span>{item.mandate?.matter_type || t('unknown')}</span>
                  </div>
                </div>

                {/* Invitation Stats */}
                <div className="bg-emerald-50 p-3 rounded-lg">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Users className="h-3 w-3" />
                      <span>{stats.invited_count} {t('invited')}</span>
                    </div>
                    <div className="flex items-center gap-1 text-emerald-600">
                      <CheckCircle className="h-3 w-3" />
                      <span>{stats.submitted_count} {t('submitted')}</span>
                    </div>
                  </div>
                  {stats.conflicted_count > 0 && (
                    <div className="text-xs text-orange-600">
                      {stats.conflicted_count} {t('conflicts')}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onAuctionClick?.(item)}
                      className="bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                    >
                      <Target className="h-4 w-4 mr-1" />
                      {t('auction')}
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onViewItem?.(item)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-600">
                  <CheckCircle className="h-3 w-3" />
                  <span>{t('readyForReverseAuction')}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {showSeparator && <Separator />}
    </div>
  );
}
