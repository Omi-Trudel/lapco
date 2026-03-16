import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { 
  FileText, 
  Building2, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  MoreHorizontal 
} from "lucide-react";
import { getStatusColorClass } from "@/domain/shared/status.rules";

export function RecentActivity() {
  const { t } = useTranslation('dashboard');

  const activities = [
    {
      id: 1,
      type: "rfp",
      title: "M&A Beratung Q4 2024",
      company: "Schmidt & Partner",
      status: "pending",
      statusText: t('recentActivities.proposalPending'),
      time: t('recentActivities.hoursAgo', { count: 2 }),
      icon: FileText,
    },
    {
      id: 2,
      type: "proposal",
      title: "Arbeitsrecht Panel 2025",
      company: "Keller Rechtsanwälte",
      status: "submitted",
      statusText: t('recentActivities.proposalReceived'),
      time: t('recentActivities.hoursAgo', { count: 4 }),
      icon: Building2,
    },
    {
      id: 3,
      type: "review",
      title: "IP-Mandat Evaluierung",
      company: "Wagner & Associates",
      status: "completed",
      statusText: t('recentActivities.completed'),
      time: t('recentActivities.daysAgo', { count: 1 }),
      icon: CheckCircle,
    },
    {
      id: 4,
      type: "urgent",
      title: "Compliance Prüfung",
      company: "Müller Law Group",
      status: "urgent",
      statusText: t('recentActivities.deadlineExpiring'),
      time: t('recentActivities.daysAgo', { count: 2 }),
      icon: AlertCircle,
    },
  ];

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-legal-gray">{t('recentActivities.title')}</CardTitle>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/30 transition-colors">
              <div className="p-2 rounded-lg bg-primary-soft">
                <activity.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-medium text-legal-gray truncate">
                    {activity.title}
                  </h4>
                  <Badge variant="outline" className={getStatusColorClass(activity.status)}>
                    {activity.statusText}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xs text-muted-foreground">{activity.company}</p>
                  <span className="text-xs text-muted-foreground">•</span>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{activity.time}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button variant="ghost" className="w-full mt-4">
          {t('recentActivities.viewAll')}
        </Button>
      </CardContent>
    </Card>
  );
}
