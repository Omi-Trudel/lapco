import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LPMPhase, LPMTask } from '@/types/lpm';
import { LPMTaskCard } from './LPMTaskCard';
import { LPMProgressBar } from './LPMProgressBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';

interface LPMPhaseColumnProps {
  phase: LPMPhase;
  tasks: LPMTask[];
  allTasks: LPMTask[];
  phaseProgress: number;
  onTaskClick: (task: LPMTask) => void;
  onAddTask: (phaseId: string, title: string) => void;
}

export function LPMPhaseColumn({
  phase,
  tasks,
  allTasks,
  phaseProgress,
  onTaskClick,
  onAddTask,
}: LPMPhaseColumnProps) {
  const { t } = useTranslation('lpm');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({ id: phase.id, data: { type: 'phase', phase } });

  const taskIds = tasks.map(t => t.id);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    onAddTask(phase.id, newTitle.trim());
    setNewTitle('');
    setIsAdding(false);
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col rounded-lg bg-muted/50 min-w-[300px] w-[300px] shrink-0',
        isOver && 'ring-2 ring-primary/50'
      )}
    >
      {/* Phase Header */}
      <div className="p-3 pb-2">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-sm truncate" style={{ color: phase.color }}>
            {phase.title}
          </h3>
          <span className="text-xs text-muted-foreground">
            {tasks.length} {t('phase.tasks')}
          </span>
        </div>
        <LPMProgressBar value={phaseProgress} size="sm" />
      </div>

      {/* Task Cards */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="flex-1 overflow-y-auto p-2 space-y-2 min-h-[100px]">
          {tasks.map(task => {
            const subTasks = allTasks.filter(t => t.parent_task_id === task.id);
            return (
              <LPMTaskCard
                key={task.id}
                task={task}
                subTasksCount={subTasks.length}
                subTasksCompleted={subTasks.filter(t => t.status === 'completed').length}
                onClick={() => onTaskClick(task)}
              />
            );
          })}
        </div>
      </SortableContext>

      {/* Add Task */}
      <div className="p-2 pt-0">
        {isAdding ? (
          <div className="flex gap-1">
            <Input
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              placeholder={t('task.enterTitle')}
              className="h-8 text-sm"
              autoFocus
              onKeyDown={e => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') { setIsAdding(false); setNewTitle(''); }
              }}
            />
            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => { setIsAdding(false); setNewTitle(''); }}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground h-8"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            {t('phase.addTask')}
          </Button>
        )}
      </div>
    </div>
  );
}
