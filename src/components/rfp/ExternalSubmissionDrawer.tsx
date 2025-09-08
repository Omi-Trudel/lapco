import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  DollarSign, 
  Clock, 
  FileText, 
  CheckCircle, 
  Building2,
  Euro,
  Calculator,
  MessageSquare
} from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";

interface WorkPackageSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  submitted_at?: string;
  updated_at: string;
}

interface ExternalSubmissionDrawerProps {
  open: boolean;
  onClose: () => void;
  workPackage: any;
  submission?: WorkPackageSubmission;
  anbieterName: string;
  readOnly?: boolean;
}

export function ExternalSubmissionDrawer({
  open,
  onClose,
  workPackage,
  submission,
  anbieterName,
  readOnly = true
}: ExternalSubmissionDrawerProps) {
  
  const formatCurrency = (amount: number, currency: string = 'EUR') => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd.MM.yyyy HH:mm", { locale: de });
  };

  const getPricingDisplay = () => {
    if (!submission?.pricing_data) {
      return { type: "Nicht bearbeitet", details: null };
    }

    const pricingData = submission.pricing_data;
    
    switch (pricingData.pricing_type) {
      case 'fixed':
        return {
          type: "Festpreis",
          details: {
            amount: pricingData.fixed_price,
            currency: pricingData.currency || 'EUR'
          }
        };
      
      case 'hourly':
        return {
          type: "Stundensatz",
          details: {
            rates: pricingData.hourly_rates || {},
            currency: pricingData.currency || 'EUR'
          }
        };
      
      case 'capped':
        return {
          type: "Gedeckelt",
          details: {
            cap: pricingData.cap_amount,
            rate: pricingData.hourly_rate,
            currency: pricingData.currency || 'EUR'
          }
        };
      
      default:
        return { type: "Nicht festgelegt", details: null };
    }
  };

  const renderPricingDetails = () => {
    const pricing = getPricingDisplay();
    
    if (!pricing.details) {
      return (
        <div className="text-center py-4 text-muted-foreground">
          Keine Preisangaben verfügbar
        </div>
      );
    }

    switch (pricing.type) {
      case 'Festpreis':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="font-medium">Festpreis:</span>
              <span className="text-lg font-bold text-green-600">
                {formatCurrency(pricing.details.amount, pricing.details.currency)}
              </span>
            </div>
          </div>
        );
      
      case 'Stundensatz':
        return (
          <div className="space-y-3">
            <h4 className="font-medium">Stundensätze nach Senioritätslevel:</h4>
            <div className="space-y-2">
              {Object.entries(pricing.details.rates as Record<string, any>).map(([role, data]) => (
                <div key={role} className="flex items-center justify-between p-2 bg-secondary rounded">
                  <span className="capitalize">{role}:</span>
                  <div className="text-right">
                    <div className="font-medium">
                      {formatCurrency(data.rate || 0, pricing.details.currency)} / Std.
                    </div>
                    {data.hours && (
                      <div className="text-sm text-muted-foreground">
                        {data.hours} Stunden geschätzt
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      
      case 'Gedeckelt':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="font-medium">Cap-Betrag:</span>
              <span className="text-lg font-bold text-orange-600">
                {formatCurrency(pricing.details.cap, pricing.details.currency)}
              </span>
            </div>
            {pricing.details.rate && (
              <div className="flex items-center justify-between p-2 bg-muted rounded">
                <span>Stundensatz:</span>
                <span>{formatCurrency(pricing.details.rate, pricing.details.currency)} / Std.</span>
              </div>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  const renderQuestionAnswers = () => {
    if (!submission?.question_answers || Object.keys(submission.question_answers).length === 0) {
      return (
        <div className="text-center py-4 text-muted-foreground">
          Keine Fragen beantwortet
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {Object.entries(submission.question_answers).map(([questionId, answer]) => {
          const question = workPackage.questions?.find((q: any) => q.id === questionId);
          if (!question) return null;

          return (
            <div key={questionId} className="space-y-2">
              <h5 className="font-medium text-sm">{question.text}</h5>
              <div className="p-3 bg-secondary rounded-lg">
                {typeof answer === 'boolean' ? (
                  <Badge variant={answer ? 'default' : 'outline'}>
                    {answer ? 'Ja' : 'Nein'}
                  </Badge>
                ) : Array.isArray(answer) ? (
                  <div className="flex flex-wrap gap-1">
                    {answer.map((item, index) => (
                      <Badge key={index} variant="outline">{item}</Badge>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm">{String(answer)}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            {anbieterName} - {workPackage.title}
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-5rem)] mt-6">
          <div className="space-y-6 pr-4">
            {/* Status und Timing */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Status & Timing
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Status:</span>
                  <Badge variant={submission?.status === 'submitted' ? 'default' : 'secondary'}>
                    {submission?.status === 'submitted' ? 'Eingereicht' : 
                     submission?.status === 'draft' ? 'Entwurf' : 'Nicht bearbeitet'}
                  </Badge>
                </div>
                
                {submission?.updated_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Letzte Änderung:</span>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(submission.updated_at)}
                    </span>
                  </div>
                )}
                
                {submission?.submitted_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Eingereicht:</span>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(submission.submitted_at)}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Arbeitspaket Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Arbeitspaket Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <span className="text-sm font-medium">Titel:</span>
                  <p className="text-sm text-muted-foreground mt-1">{workPackage.title}</p>
                </div>
                
                {workPackage.description && (
                  <div>
                    <span className="text-sm font-medium">Beschreibung:</span>
                    <p className="text-sm text-muted-foreground mt-1">{workPackage.description}</p>
                  </div>
                )}
                
                {workPackage.in_scope && workPackage.in_scope.length > 0 && (
                  <div>
                    <span className="text-sm font-medium">Im Umfang enthalten:</span>
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-1 space-y-1">
                      {workPackage.in_scope.map((item: string, index: number) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {workPackage.out_of_scope && workPackage.out_of_scope.length > 0 && (
                  <div>
                    <span className="text-sm font-medium">Nicht im Umfang:</span>
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-1 space-y-1">
                      {workPackage.out_of_scope.map((item: string, index: number) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Separator />

            {/* Preisangaben */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Preisangaben
                </CardTitle>
              </CardHeader>
              <CardContent>
                {renderPricingDetails()}
              </CardContent>
            </Card>

            {/* Fragen & Antworten */}
            {workPackage.questions && workPackage.questions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Fragen & Antworten
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {renderQuestionAnswers()}
                </CardContent>
              </Card>
            )}

            {/* Kommentare/Annahmen */}
            {submission?.pricing_data?.comments && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Kommentare & Annahmen</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {submission.pricing_data.comments}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}