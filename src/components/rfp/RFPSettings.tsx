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
import { de } from "date-fns/locale";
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
  const { t } = useTranslation('common');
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

  // Load existing data when component mounts or data changes
  useEffect(() => {
    if (data) {
      // Load RFP data
      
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
    "DACH", "Europa", "USA", "Asien-Pazifik", "Global", "Deutschland",
    "Österreich", "Schweiz", "UK", "Sonstige"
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
      title: "Genehmigt",
      description: "Die Budgetgenehmigung wurde erteilt. Sie können fortfahren.",
    });
  };

  const handleReject = () => {
    setApprovalStatus('not_approved');
    setShowRejectionMessage(true);
    // Dialog stays open to show rejection message
  };

  const handleCloseRejection = () => {
    setShowApprovalDialog(false);
    setShowRejectionMessage(false);
    // Keep approvalStatus as 'not_approved' to block "Weiter" button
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
            Zeitleiste
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Einreichungsfrist</Label>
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
                      format(deadline, "PPP", { locale: de })
                    ) : (
                      <span>Datum auswählen</span>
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
                <Label>Reverse Auction</Label>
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
                        format(auctionStart, "PPP", { locale: de })
                      ) : (
                        <span>Auktionsstart</span>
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
            Konfliktprüfung
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="conflict-check" className="text-base font-medium">
                Konfliktprüfung aktivieren
              </Label>
              <p className="text-sm text-muted-foreground mt-1">
                Anbieter sehen RFP-Inhalte erst nach Bestätigung der Konfliktfreiheit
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
            Tracking & Kategorisierung
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Mandatskategorie</Label>
              <Select
                value={tracking.category}
                onValueChange={(value) => setTracking(prev => ({ ...prev, category: value }))}
                disabled={isMatterTypesLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder={isMatterTypesLoading ? "Laden..." : "Kategorie wählen"} />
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
              <Label>Region</Label>
              <Select
                value={tracking.region}
                onValueChange={(value) => setTracking(prev => ({ ...prev, region: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Region wählen" />
                </SelectTrigger>
                <SelectContent>
                  {regions.map(region => (
                    <SelectItem key={region} value={region}>{region}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Budgetklasse</Label>
              <Select
                value={tracking.budgetClass}
                onValueChange={(value) => {
                  // Update tracking state
                  setTracking(prev => ({ ...prev, budgetClass: value }));
                  
                  // Check if approval is required
                  if (requiresApproval(value)) {
                    // If budget class requires approval, reset approval status and show dialog
                    setApprovalStatus(null);
                    setShowRejectionMessage(false);
                    setShowApprovalDialog(true);
                  } else {
                    // For lower budget classes, auto-approve
                    setApprovalStatus('approved');
                    setShowApprovalDialog(false);
                    setShowRejectionMessage(false);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Budget wählen" />
                </SelectTrigger>
                <SelectContent>
                  {budgetClasses.map(budget => (
                    <SelectItem key={budget} value={budget}>{budget}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priorität</Label>
              <Select
                value={tracking.priority}
                onValueChange={(value) => setTracking(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Niedrig</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">Hoch</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scorecard */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-legal-gray flex items-center gap-2">
            <Target className="h-5 w-5" />
            Bewertungsmatrix (Scorecard - nur intern)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Definieren Sie die Bewertungskriterien für die spätere Angebotsbewertung
          </p>
          
          {scorecard.map((item, index) => (
            <Card key={index} className="p-4 border">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Input
                    value={item.criterion}
                    onChange={(e) => updateScorecard(index, "criterion", e.target.value)}
                    placeholder="Bewertungskriterium"
                    className="flex-1"
                  />
                  <div className="flex items-center gap-2 min-w-24">
                    <Input
                      type="number"
                      value={item.weight}
                      onChange={(e) => updateScorecard(index, "weight", parseInt(e.target.value) || 0)}
                      className="w-16 text-center"
                      min="0"
                      max="100"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
                <Textarea
                  value={item.description}
                  onChange={(e) => updateScorecard(index, "description", e.target.value)}
                  placeholder="Beschreibung der Bewertungskriterien..."
                  rows={2}
                />
              </div>
            </Card>
          ))}
          
          <div className="flex justify-between items-center p-3 bg-primary-soft rounded-lg">
            <span className="font-medium text-primary">Gesamtgewichtung:</span>
            <Badge 
              className={`${
                scorecard.reduce((sum, item) => sum + item.weight, 0) === 100 
                  ? "bg-accent text-accent-foreground" 
                  : "bg-warning text-warning-foreground"
              }`}
            >
              {scorecard.reduce((sum, item) => sum + item.weight, 0)}%
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <AlertDialog 
        open={showApprovalDialog} 
        onOpenChange={(open) => {
          // Only allow closing if rejection message is shown (Close button clicked)
          // OR if approval was already granted
          if (!open && (showRejectionMessage || approvalStatus === 'approved')) {
            setShowApprovalDialog(false);
          }
          // Otherwise, ignore close attempts (prevents ESC/outside-click bypass)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approval required</AlertDialogTitle>
            <AlertDialogDescription>
              {!showRejectionMessage ? (
                <>
                  Das ausgewählte Budget ({tracking.budgetClass}) erfordert eine interne Genehmigung.
                  Bitte bestätigen Sie, dass die Genehmigung vorliegt.
                </>
              ) : (
                <span className="text-destructive font-medium">
                  Please contact Legal Operations
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {!showRejectionMessage ? (
              <>
                <AlertDialogCancel onClick={handleReject}>
                  Not Approved
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleApprove}>
                  Approved
                </AlertDialogAction>
              </>
            ) : (
              <AlertDialogCancel onClick={handleCloseRejection}>
                Close
              </AlertDialogCancel>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onPrev}>
          Zurück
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
            Save as Draft
          </Button>
        )}
        <Button 
          variant="professional" 
          onClick={handleNext}
          disabled={
            !deadline || 
            scorecard.reduce((sum, item) => sum + item.weight, 0) !== 100 ||
            (requiresApproval(tracking.budgetClass) && approvalStatus !== 'approved')
          }
        >
          Weiter
        </Button>
      </div>
    </div>
  );
}