import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Calendar, 
  Building2, 
  Eye, 
  FileText,
  Download,
  Target,
  CheckCircle,
  Users,
  Clock
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

interface RFPCardProps {
  rfp: {
    id: string;
    status: "open" | "sent" | "pending" | "closed" | "ready_for_auction";
    step_data: any;
    current_step: number;
    created_at: string;
    mandate: {
      id: string;
      title: string;
      description: string;
      matter_type: string;
    } | null;
    invitation_stats?: {
      invited_count: number;
      submitted_count: number;
      conflicted_count: number;
    };
  };
  variant?: "auction-ready" | "active" | "pending" | "archived" | "uncategorized";
  onViewRFP?: (rfp: any) => void;
  onStatusChange?: (rfpId: string, newStatus: "open" | "sent" | "pending" | "closed" | "ready_for_auction") => void;
  onDeleteRFP?: (rfp: any) => void;
}

export function RFPCard({ rfp, variant = "active", onViewRFP, onStatusChange, onDeleteRFP }: RFPCardProps) {
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      open: { label: "Offen", variant: "outline" as const, color: "text-orange-600" },
      sent: { label: "Versendet", variant: "default" as const, color: "text-green-600" },
      pending: { label: "Ausstehend", variant: "secondary" as const, color: "text-blue-600" },
      closed: { label: "Geschlossen", variant: "outline" as const, color: "text-gray-600" },
      ready_for_auction: { label: "Auktionsbereit", variant: "default" as const, color: "text-emerald-600" }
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

  const getVariantStyles = () => {
    switch (variant) {
      case "auction-ready":
        return {
          cardClass: "border-emerald-200",
          progressColor: "bg-emerald-500",
          statusOverride: { label: "Auktionsbereit", variant: "default" as const, className: "bg-emerald-100 text-emerald-800" }
        };
      case "pending":
        return {
          cardClass: "border-yellow-200", 
          progressColor: "bg-yellow-500",
          statusOverride: { label: "Pending", variant: "secondary" as const, className: "bg-yellow-100 text-yellow-800" }
        };
      case "uncategorized":
        return {
          cardClass: "border-orange-200",
          progressColor: "bg-primary",
          statusOverride: null
        };
      default:
        return {
          cardClass: "",
          progressColor: "bg-primary", 
          statusOverride: null
        };
    }
  };

  const statusConfig = getStatusBadge(rfp.status);
  const completion = getCompletionPercentage(rfp.step_data, rfp.current_step);
  const stepData = rfp.step_data || {};
  const stats = rfp.invitation_stats || { invited_count: 0, submitted_count: 0, conflicted_count: 0 };
  const variantStyles = getVariantStyles();

  return (
    <Card className={`shadow-card hover:shadow-lg transition-shadow ${variantStyles.cardClass}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg text-foreground line-clamp-2">
              {stepData.summary?.title || rfp.mandate?.title || "Unbenannter RFP"}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {rfp.mandate?.title}
            </p>
          </div>
          <Badge 
            variant={variantStyles.statusOverride?.variant || statusConfig.variant} 
            className={variantStyles.statusOverride?.className || statusConfig.color}
          >
            {variantStyles.statusOverride?.label || statusConfig.label}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Fortschritt</span>
            <span className="font-medium">{completion}%</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className={`h-full ${variantStyles.progressColor} transition-all duration-300 ease-out`}
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        {/* Metadata */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(rfp.created_at)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Building2 className="h-3 w-3" />
            <span>{rfp.mandate?.matter_type || "Unbekannt"}</span>
          </div>
        </div>

        {/* Invitation Stats */}
        {variant === "auction-ready" && (
          <div className="bg-emerald-50 p-3 rounded-lg">
            <div className="flex items-center justify-between text-xs mb-2">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Users className="h-3 w-3" />
                <span>{stats.invited_count} eingeladen</span>
              </div>
              <div className="flex items-center gap-1 text-emerald-600">
                <CheckCircle className="h-3 w-3" />
                <span>{stats.submitted_count} eingereicht</span>
              </div>
            </div>
            {stats.conflicted_count > 0 && (
              <div className="text-xs text-orange-600">
                {stats.conflicted_count} Konflikt{stats.conflicted_count !== 1 ? 'e' : ''}
              </div>
            )}
          </div>
        )}

        {/* Active RFP Stats */}
        {variant === "active" && rfp.invitation_stats && (
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>{rfp.invitation_stats.invited_count} eingeladen</span>
            </div>
            <div className="flex items-center gap-1 text-accent">
              <Target className="h-3 w-3" />
              <span>{rfp.invitation_stats.submitted_count} eingereicht</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {variant === "auction-ready" && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = `/auctions`}
                className="bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
              >
                <Target className="h-4 w-4 mr-1" />
                Auktion
              </Button>
            )}
            
            {variant === "active" && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = `/rfp?rfpId=${rfp.id}&step=${rfp.current_step}`}
              >
                <FileText className="h-4 w-4 mr-1" />
                RFP
              </Button>
            )}

            {(variant === "pending" || variant === "uncategorized") && (
              <Button
                onClick={() => window.location.href = `/mandates/${rfp.mandate?.id}`}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-2" />
                Öffnen
              </Button>
            )}

            {onViewRFP && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => onViewRFP(rfp)}
              >
                <Eye className="h-4 w-4" />
              </Button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {variant === "active" && rfp.status === "sent" && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = `/proposals?rfpId=${rfp.id}`}
              >
                <Download className="h-4 w-4" />
              </Button>
            )}

            {variant === "auction-ready" && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = `/proposals?rfpId=${rfp.id}`}
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Status Messages */}
        {variant === "auction-ready" && (
          <div className="flex items-center gap-2 text-xs text-emerald-600">
            <CheckCircle className="h-3 w-3" />
            <span>Bereit für Reverse Auction</span>
          </div>
        )}

        {variant === "active" && rfp.status === "sent" && (
          <div className="flex items-center gap-2 text-xs text-accent">
            <CheckCircle className="h-3 w-3" />
            <span>RFP erfolgreich versendet</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}