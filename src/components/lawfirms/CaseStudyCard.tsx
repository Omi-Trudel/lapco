import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp, Building2, Calendar, DollarSign } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CaseStudy } from "@/types/lawFirm";

interface CaseStudyCardProps {
  caseStudy: CaseStudy;
}

export function CaseStudyCard({ caseStudy }: CaseStudyCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation('anbieter');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <Card className={caseStudy.is_featured ? "border-primary" : ""}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{caseStudy.title}</CardTitle>
            <CardDescription className="mt-1">
              {caseStudy.client_name && `${caseStudy.client_name} | `}
              {caseStudy.industry}
            </CardDescription>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant="secondary">{caseStudy.practice_area}</Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {caseStudy.year}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm">{caseStudy.description}</p>

        {caseStudy.deal_value && (
          <Badge variant="secondary" className="flex items-center gap-1 w-fit">
            <DollarSign className="h-3 w-3" />
            {t('caseStudy.dealValue')}: {formatCurrency(caseStudy.deal_value)}
          </Badge>
        )}

        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full flex items-center justify-between p-0">
              <span className="text-sm font-medium">{t('caseStudy.showDetails')}</span>
              {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-3 mt-3">
            {caseStudy.challenge && (
              <div>
                <h4 className="font-semibold text-sm mb-1">{t('caseStudy.challenge')}</h4>
                <p className="text-sm text-muted-foreground">{caseStudy.challenge}</p>
              </div>
            )}
            {caseStudy.solution && (
              <div>
                <h4 className="font-semibold text-sm mb-1">{t('caseStudy.solution')}</h4>
                <p className="text-sm text-muted-foreground">{caseStudy.solution}</p>
              </div>
            )}
            {caseStudy.outcome && (
              <div>
                <h4 className="font-semibold text-sm mb-1">{t('caseStudy.outcome')}</h4>
                <p className="text-sm text-muted-foreground">{caseStudy.outcome}</p>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
