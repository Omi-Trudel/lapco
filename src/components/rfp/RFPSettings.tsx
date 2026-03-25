import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { CalendarIcon, Clock, Shield, BarChart3, Target } from "lucide-react";
import { format } from "date-fns";
import { enGB } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useMatterTypes } from "@/hooks/useMatterTypes";

interface RFPSettingsProps {
  data: any;
  onNext: (data: any) => void;
  onPrev: () => void;
  onSave?: (data: any) => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function RFPSettings({ data, onNext, onPrev, onSave }: RFPSettingsProps) {
  const { t, i18n } = useTranslation(['rfp', 'common']);
  const { toast } = useToast();
  const { data: matterTypes, isLoading: isMatterTypesLoading } = useMatterTypes();
  const [deadline, setDeadline] = useState<Date>();
  const [auctionEnabled, setAuctionEnabled] = useState(false);
  const [auctionStart, setAuctionStart] = useState<Date>();
  const [conflictCheck, setConflictCheck] = useState(true);
  
  const [tracking, setTracking] = useState({
    category: "",
    region: "",
    budgetClass: "",
    priority: "medium"
  });

  // Approval workflow state
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<'approved' | 'not_approved' | null>(null);
  const [showRejectionMessage, setShowRejectionMessage] = useState(false);

  const [scorecard, setScorecard] = useState([
    { criterion: "Fachliche Expertise", weight: 30, description: "" },
    { criterion: "Preis-Leistungs-Verhältnis", weight: 25, description: "" },
    { criterion: "Team-Zusammensetzung", weight: 20, description: "" },
    { criterion: "Referenzen/Erfahrung", weight: 15, description: "" },
    { criterion: "DEI-Kriterien", weight: 10, description: "" }
  ]);

  const dateLocale = i18n.language === 'de' ? undefined : enGB;

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      if (data.deadline) {
        setDeadline(new Date(data.deadline));
      }
      if (data.auctionEnabled !== undefined) {
        setAuctionEnabled(data.auctionEnabled);
      }
      if (data.auctionStart) {
        setAuctionStart(new Date(data.auctionStart));
      }
      if (data.conflictCheck !== undefined) {
        setConflictCheck(data.conflictCheck);
      }
      if (data.tracking) {
        setTracking(data.tracking);
      }
      if (data.scorecard) {
        setScorecard(data.scorecard);
      }
    }
  }, [data]);

  const updateScorecard = (index: number, field: string, value: any) => {
    setScorecard(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    ));
  };

  const regions = [
    "DACH", "Europe", "USA", "Asia-Pacific", "Global", "Germany",
    "Austria", "Switzerland", "UK", "Other"
  ];

  const budgetClasses = [
    "< 50k EUR", "50k - 150k EUR", "150k - 500k EUR", 
    "500k - 1M EUR", "> 1M EUR"
  ];

  // Helper: Check if budget requires approval
  const requiresApproval = (budgetClass: string): boolean => {
    return budgetClass === "500k - 1M EUR" || budgetClass === "> 1M EUR";
  };

  // Approval dialog handlers
  const handleApprove = () => {
    setApprovalStatus('approved');
    setShowApprovalDialog(false);
    setShowRejectionMessage(false);
    
    toast({
      title: t('rfp:settings.approved'),
      description: t('rfp:settings.approvalGranted'),
    });
  };

  const handleReject = () => {
    setApprovalStatus('not_approved');
    setShowRejectionMessage(true);
  };

  const handleCloseRejection = () => {
    setShowApprovalDialog(false);
    setShowRejectionMessage(false);
  };

  const handleNext = () => {
    const settingsData = {
      deadline,
      auctionEnabled,
      auctionStart,
      conflictCheck,
      tracking,
      scorecard
    };
    onNext(settingsData);
  };

  return (
    <div className="space-y-6">
      {/* Timeline */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {t('rfp:settings.timeline')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('rfp:settings.submissionDeadline')}</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !deadline && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deadline ? (
                      format(deadline, "PPP", { locale: dateLocale })
                    ) : (
                      <span>{t('rfp:settings.selectDate')}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={deadline}
                    onSelect={setDeadline}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{t('rfp:settings.reverseAuction')}</Label>
                <Switch
                  checked={auctionEnabled}
                  onCheckedChange={setAuctionEnabled}
                />
              </div>
              {auctionEnabled && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !auctionStart && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {auctionStart ? (
                        format(auctionStart, "PPP", { locale: dateLocale })
                      ) : (
                        <span>{t('rfp:settings.auctionStart')}</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={auctionStart}
                      onSelect={setAuctionStart}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conflict Check */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {t('rfp:settings.conflictCheck')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="conflict-check" className="text-base font-medium">
                {t('rfp:settings.enableConflictCheck')}
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                {t('rfp:settings.conflictCheckDesc')}
              </p>
            </div>
            <Switch
              id="conflict-check"
              checked={conflictCheck}
              onCheckedChange={setConflictCheck}
            />
          </div>
        </CardContent>
      </Card>

      {/* Tracking Fields */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            {t('rfp:settings.trackingTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('rfp:settings.matterCategory')}</Label>
              <Select
                value={tracking.category}
                onValueChange={(value) => setTracking(prev => ({ ...prev, category: value }))}
                disabled={isMatterTypesLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isMatterTypesLoading ? t('rfp:settings.loading') : t('rfp:settings.selectCategory')} />
                </SelectTrigger>
                <SelectContent>
                   {matterTypes?.map(matterType => (
                     <SelectItem key={matterType.id} value={matterType.matter_type}>
                       {t(`common:matterTypes.${matterType.matter_type}`, matterType.matter_name)}
                     </SelectItem>
                   ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('rfp:settings.region')}</Label>
              <Select
                value={tracking.region}
                onValueChange={(value) => setTracking(prev => ({ ...prev, region: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('rfp:settings.selectRegion')} />
                </SelectTrigger>
                <SelectContent>
                  {regions.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('rfp:settings.budgetClass')}</Label>
              <Select
                value={tracking.budgetClass}
                onValueChange={(value) => {
                  setTracking(prev => ({ ...prev, budgetClass: value }));
                  
                  if (requiresApproval(value)) {
                    setApprovalStatus(null);
                    setShowRejectionMessage(false);
                    setShowApprovalDialog(true);
                  } else {
                    setApprovalStatus('approved');
                    setShowApprovalDialog(false);
                    setShowRejectionMessage(false);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('rfp:settings.selectBudget')} />
                </SelectTrigger>
                <SelectContent>
                  {budgetClasses.map(budget => (
                    <SelectItem key={budget} value={budget}>{budget}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('rfp:settings.priority')}</Label>
              <Select
                value={tracking.priority}
                onValueChange={(value) => setTracking(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">{t('rfp:settings.low')}</SelectItem>
                  <SelectItem value="medium">{t('rfp:settings.medium')}</SelectItem>
                  <SelectItem value="high">{t('rfp:settings.high')}</SelectItem>
                  <SelectItem value="urgent">{t('rfp:settings.urgent')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <AlertDialog 
        open={showApprovalDialog} 
        onOpenChange={(open) => {
          if (!open && (showRejectionMessage || approvalStatus === 'approved')) {
            setShowApprovalDialog(false);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('rfp:settings.approvalRequired')}</AlertDialogTitle>
            <AlertDialogDescription>
              {!showRejectionMessage ? (
                <>
                  {t('rfp:settings.approvalDesc', { budgetClass: tracking.budgetClass })}
                </>
              ) : (
                <span className="text-destructive font-medium">
                  {t('rfp:settings.contactLegalOps')}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {!showRejectionMessage ? (
              <>
                <AlertDialogCancel onClick={handleReject}>
                  {t('rfp:settings.notApproved')}
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleApprove}>
                  {t('rfp:settings.approved')}
                </AlertDialogAction>
              </>
            ) : (
              <AlertDialogCancel onClick={handleCloseRejection}>
                {t('rfp:settings.close')}
              </AlertDialogCancel>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onPrev}>
          {t('rfp:settings.back')}
        </Button>
        {onSave && (
          <Button variant="outline" onClick={() => {
            const settingsData = {
              deadline,
              auctionEnabled,
              auctionStart,
              conflictCheck,
              tracking,
              scorecard
            };
            onSave?.(settingsData);
          }}>
            {t('rfp:settings.saveAsDraft')}
          </Button>
        )}
        <Button 
          variant="professional" 
          onClick={handleNext}
          disabled={!deadline}
        >
          {t('rfp:settings.next')}
        </Button>
      </div>
    </div>
  );
}
