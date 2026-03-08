import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Building2, Calendar, Euro } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface QuickStartCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  onClick: () => void;
}

function QuickStartCard({ title, description, icon: Icon, onClick }: QuickStartCardProps) {
  return (
    <Card 
      className={cn(
        "shadow-card hover:shadow-elevated transition-all duration-300 cursor-pointer"
      )}
      onClick={onClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-bold text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-xs text-muted-foreground">{description}</div>
      </CardContent>
    </Card>
  );
}

export function RFPQuickStart() {
  const navigate = useNavigate();
  const { t } = useTranslation(['dashboard']);

  const quickStartActions = [
    {
      title: t('quickStartActions.rfps'),
      description: t('quickStartActions.rfpsDesc'),
      icon: Euro,
      route: "/rfps"
    },
    {
      title: t('quickStartActions.mandates'),
      description: t('quickStartActions.mandatesDesc'),
      icon: FileText,
      route: "/mandates"
    },
    {
      title: t('quickStartActions.proposalComparison'),
      description: t('quickStartActions.proposalComparisonDesc'),
      icon: Building2,
      route: "/proposal-comparison"
    },
    {
      title: t('quickStartActions.templates'),
      description: t('quickStartActions.templatesDesc'),
      icon: Calendar,
      route: "/admin?tab=templates"
    }
  ];

  return (
    <>
      {quickStartActions.map((action) => (
        <QuickStartCard
          key={action.title}
          title={action.title}
          description={action.description}
          icon={action.icon}
          onClick={() => navigate(action.route)}
        />
      ))}
    </>
  );
}
