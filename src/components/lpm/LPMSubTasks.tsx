import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LPMTask } from '@/types/lpm';
import { useLPMTasks } from '@/hooks/useLPMTasks';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LPMProgressBar } from './LPMProgressBar';
import { Plus, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LPMSubTasksProps {
  parentTask: LPMTask;
  allTasks: LPMTask[];
  mandateId: string;
  orgId: string;
  userId: string;
  readOnly?: boolean;
  onSubTaskClick?: (task: LPMTask) => void;
}

const statusDot: Record<string, string> = {
  not_started: 'bg-muted-foreground',
  in_progress: 'bg-blue-500',
  in_review: 'bg-purple-500',
  completed: 'bg-green-500',
  on_hold: 'bg-yellow-500',
};

export function LPMSubTasks({
  parentTask,
  allTasks,
  mandateId,
  orgId,
  userId,
  readOnly = false,
  onSubTaskClick,
}: LPMSubTasksProps) {
  const { t } = useTranslation('lpm');
  const { createTask } = useLPMTasks(mandateId);
  const [newTitle, setNewTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const subTasks = allTasks
    .filter(t => t.parent_task_id === parentTask.id)
    .sort((a, b) => a.sort_order - b.sort_order);

  const completedCount = subTasks.filter(t => t.status === 'completed').length;

  const handleAdd = async () => {
    if (!newTitle.trim()) return;
    await createTask.mutateAsync({
      mandate_id: mandateId,
      phase_id: parentTask.phase_id,
      parent_task_id: parentTask.id,
      title: newTitle.trim(),
      status: 'not_started',
      priority: 'medium',
      sort_order: subTasks.length,
      organization_id: orgId,
      created_by: userId,
    } as any);
    setNewTitle('');
    setIsAdding(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">{t('task.subTasks')}</h4>
        {subTasks.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {completedCount}/{subTasks.length}
          </span>
        )}
      </div>

      <div className="space-y-1">
        {subTasks.map(sub => (
          <div
            key={sub.id}
            className="flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-muted/50 cursor-pointer group"
            onClick={() => onSubTaskClick?.(sub)}
          >
            <div className={cn('h-2 w-2 rounded-full shrink-0', statusDot[sub.status])} />
            <span className={cn(
              'text-sm flex-1 truncate',
              sub.status === 'completed' && 'line-through text-muted-foreground'
            )}>
              {sub.title}
            </span>
            <LPMProgressBar value={sub.progress_percentage} size="sm" className="w-16" showLabel={false} />
            {sub.assignee?.display_name && (
              <span className="text-[10px] text-muted-foreground truncate max-w-[80px]">
                {sub.assignee.display_name}
              </span>
            )}
            <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100" />
          </div>
        ))}
      </div>

      {!readOnly && (
        <>
          {isAdding ? (
            <div className="flex gap-2">
              <Input
                autoFocus
                placeholder={t('task.enterTitle')}
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleAdd();
                  if (e.key === 'Escape') { setIsAdding(false); setNewTitle(''); }
                }}
                className="h-8 text-sm"
              />
              <Button size="sm" variant="outline" onClick={handleAdd} disabled={!newTitle.trim()}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground"
              onClick={() => setIsAdding(true)}
            >
              <Plus className="h-3 w-3 mr-1" />
              {t('task.addSubTask')}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
