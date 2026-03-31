import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LPMTask } from '@/types/lpm';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LPMProgressBar } from './LPMProgressBar';
import { Calendar, MessageSquare, Paperclip, Link2, Lock, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isBefore, addDays } from 'date-fns';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface LPMTaskCardProps {
  task: LPMTask;
  subTasksCount?: number;
  subTasksCompleted?: number;
  commentsCount?: number;
  attachmentsCount?: number;
  onClick: () => void;
}

const priorityConfig: Record<string, { label: string; className: string }> = {
  critical: { label: 'Critical', className: 'bg-destructive text-destructive-foreground' },
  high: { label: 'High', className: 'bg-orange-500 text-white' },
  medium: { label: 'Medium', className: 'bg-yellow-500 text-white' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
};

const statusColors: Record<string, string> = {
  not_started: 'border-l-muted-foreground',
  in_progress: 'border-l-blue-500',
  in_review: 'border-l-purple-500',
  completed: 'border-l-green-500',
  on_hold: 'border-l-yellow-500',
};

export function LPMTaskCard({
  task,
  subTasksCount = 0,
  subTasksCompleted = 0,
  commentsCount = 0,
  attachmentsCount = 0,
  onClick,
}: LPMTaskCardProps) {
  const { t } = useTranslation('lpm');
  const today = new Date();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { type: 'task', task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const dueDateStatus = useMemo(() => {
    if (!task.due_date) return null;
    const due = new Date(task.due_date);
    if (task.status === 'completed') return 'completed';
    if (isBefore(due, today)) return 'overdue';
    if (isBefore(due, addDays(today, 3))) return 'soon';
    return 'ok';
  }, [task.due_date, task.status]);

  const dueDateColor = {
    overdue: 'text-destructive',
    soon: 'text-amber-500',
    ok: 'text-muted-foreground',
    completed: 'text-green-600',
  };

  const priority = priorityConfig[task.priority] || priorityConfig.medium;
  const initials = task.assignee?.display_name
    ? task.assignee.display_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group rounded-lg border bg-card p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow border-l-4',
        statusColors[task.status] || 'border-l-muted',
        isDragging && 'opacity-50 shadow-lg'
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <button
          className="mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          {/* Title + Priority */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h4 className="text-sm font-medium leading-tight truncate">{task.title}</h4>
            <div className="flex items-center gap-1 shrink-0">
              {task.visibility === 'internal_only' && (
                <Lock className="h-3 w-3 text-muted-foreground" />
              )}
              <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0', priority.className)}>
                {t(`priority.${task.priority}`)}
              </Badge>
            </div>
          </div>

          {/* Progress */}
          <LPMProgressBar value={task.progress_percentage} size="sm" className="mb-2" />

          {/* Meta row */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              {/* Assignee */}
              {initials && (
                <Avatar className="h-5 w-5">
                  <AvatarFallback className="text-[9px] bg-primary/10 text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              )}

              {/* Due date */}
              {task.due_date && dueDateStatus && (
                <span className={cn('flex items-center gap-0.5', dueDateColor[dueDateStatus])}>
                  <Calendar className="h-3 w-3" />
                  {format(new Date(task.due_date), 'dd.MM')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Sub-tasks */}
              {subTasksCount > 0 && (
                <span className="text-[10px]">
                  {subTasksCompleted}/{subTasksCount}
                </span>
              )}
              {attachmentsCount > 0 && (
                <span className="flex items-center gap-0.5">
                  <Paperclip className="h-3 w-3" /> {attachmentsCount}
                </span>
              )}
              {commentsCount > 0 && (
                <span className="flex items-center gap-0.5">
                  <MessageSquare className="h-3 w-3" /> {commentsCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
