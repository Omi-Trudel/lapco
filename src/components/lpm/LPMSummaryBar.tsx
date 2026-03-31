import { useTranslation } from 'react-i18next';
import { LPMSummaryStats } from '@/types/lpm';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Clock, AlertTriangle, Calendar } from 'lucide-react';
import { LPMProgressBar } from './LPMProgressBar';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface LPMSummaryBarProps {
  stats: LPMSummaryStats;
}

export function LPMSummaryBar({ stats }: LPMSummaryBarProps) {
  const { t, i18n } = useTranslation('lpm');
  const locale = i18n.language === 'de' ? de : undefined;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {/* Overall Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              {t('summary.overallProgress')}
            </span>
          </div>
          <div className="text-2xl font-bold mb-1">{stats.overallProgress}%</div>
          <LPMProgressBar value={stats.overallProgress} showLabel={false} size="md" />
        </CardContent>
      </Card>

      {/* Open Tasks */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-medium text-muted-foreground">
              {t('summary.openTasks')}
            </span>
          </div>
          <div className="text-2xl font-bold">{stats.openTasks}</div>
        </CardContent>
      </Card>

      {/* Overdue Tasks */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className={`h-4 w-4 ${stats.overdueTasks > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
            <span className="text-sm font-medium text-muted-foreground">
              {t('summary.overdueTasks')}
            </span>
          </div>
          <div className={`text-2xl font-bold ${stats.overdueTasks > 0 ? 'text-destructive' : ''}`}>
            {stats.overdueTasks}
          </div>
        </CardContent>
      </Card>

      {/* Next Deadline */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="h-4 w-4 text-amber-500" />
            <span className="text-sm font-medium text-muted-foreground">
              {t('summary.nextDeadline')}
            </span>
          </div>
          {stats.nextDeadline ? (
            <>
              <div className="text-lg font-bold">
                {format(new Date(stats.nextDeadline.date), 'dd.MM.yy', { locale })}
              </div>
              <p className="text-xs text-muted-foreground truncate">{stats.nextDeadline.title}</p>
            </>
          ) : (
            <div className="text-lg font-medium text-muted-foreground">{t('summary.noDeadline')}</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
