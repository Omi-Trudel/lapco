import { useTranslation } from 'react-i18next';
import { useLPMActivityLog } from '@/hooks/useLPMActivityLog';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Activity, ArrowRight, User, AlertTriangle, TrendingUp } from 'lucide-react';

interface LPMActivityLogProps {
  taskId: string;
}

const actionIcons: Record<string, typeof Activity> = {
  status_changed: ArrowRight,
  assignee_changed: User,
  priority_changed: AlertTriangle,
  progress_updated: TrendingUp,
};

export function LPMActivityLog({ taskId }: LPMActivityLogProps) {
  const { t, i18n } = useTranslation('lpm');
  const { entries, isLoading } = useLPMActivityLog(taskId, 20);
  const locale = i18n.language === 'de' ? de : enUS;

  if (isLoading || entries.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium">{t('activity.title')}</h4>
      <div className="space-y-2 max-h-[200px] overflow-y-auto">
        {entries.map(entry => {
          const Icon = actionIcons[entry.action] || Activity;
          return (
            <div key={entry.id} className="flex items-start gap-2 text-xs text-muted-foreground">
              <Icon className="h-3 w-3 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <span>{entry.description || entry.action}</span>
                <span className="ml-1 text-[10px]">
                  · {formatDistanceToNow(new Date(entry.created_at), { addSuffix: true, locale })}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
