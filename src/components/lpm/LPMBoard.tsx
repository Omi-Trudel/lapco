import { useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { LPMPhase, LPMTask, LPMFilters } from '@/types/lpm';
import { LPMPhaseColumn } from './LPMPhaseColumn';
import { LPMSummaryBar } from './LPMSummaryBar';
import { LPMFilterBar } from './LPMFilterBar';
import { LPMTaskCard } from './LPMTaskCard';
import { useLPMProgress } from '@/hooks/useLPMProgress';
import { addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isBefore, isAfter } from 'date-fns';

interface LPMBoardProps {
  mandateId: string;
  phases: LPMPhase[];
  tasks: LPMTask[];
  onTaskClick: (task: LPMTask) => void;
  onAddTask: (phaseId: string, title: string) => void;
  onMoveTask: (taskId: string, newPhaseId: string, newSortOrder: number) => void;
}

export function LPMBoard({
  mandateId,
  phases,
  tasks,
  onTaskClick,
  onAddTask,
  onMoveTask,
}: LPMBoardProps) {
  const { t } = useTranslation('lpm');
  const [filters, setFilters] = useState<LPMFilters>({});
  const [activeTask, setActiveTask] = useState<LPMTask | null>(null);
  const { summary, getPhaseProgress } = useLPMProgress(tasks, phases);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  // Filter tasks
  const filteredTasks = useMemo(() => {
    let result = tasks.filter(t => !t.parent_task_id); // Top-level only

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      );
    }

    if (filters.priorities?.length) {
      result = result.filter(t => filters.priorities!.includes(t.priority));
    }

    if (filters.statuses?.length) {
      result = result.filter(t => filters.statuses!.includes(t.status));
    }

    if (filters.visibility) {
      result = result.filter(t => t.visibility === filters.visibility);
    }

    if (filters.due_date_filter) {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      switch (filters.due_date_filter) {
        case 'overdue':
          result = result.filter(t => t.due_date && t.due_date < today && t.status !== 'completed');
          break;
        case 'this_week': {
          const weekEnd = endOfWeek(now, { weekStartsOn: 1 }).toISOString().split('T')[0];
          result = result.filter(t => t.due_date && t.due_date >= today && t.due_date <= weekEnd);
          break;
        }
        case 'this_month': {
          const monthEnd = endOfMonth(now).toISOString().split('T')[0];
          result = result.filter(t => t.due_date && t.due_date >= today && t.due_date <= monthEnd);
          break;
        }
        case 'no_date':
          result = result.filter(t => !t.due_date);
          break;
      }
    }

    return result;
  }, [tasks, filters]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Determine target phase
    const overData = over.data?.current;
    let targetPhaseId: string;
    let sortOrder = 0;

    if (overData?.type === 'phase') {
      targetPhaseId = overId;
      const phaseTasks = filteredTasks.filter(t => t.phase_id === targetPhaseId);
      sortOrder = phaseTasks.length;
    } else {
      // Dropped on another task — use that task's phase
      const overTask = tasks.find(t => t.id === overId);
      if (!overTask) return;
      targetPhaseId = overTask.phase_id;
      sortOrder = overTask.sort_order;
    }

    onMoveTask(activeId, targetPhaseId, sortOrder);
  };

  return (
    <div className="space-y-4">
      <LPMSummaryBar stats={summary} />
      <LPMFilterBar filters={filters} onFiltersChange={setFilters} />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4 min-h-[400px]">
          {phases.map(phase => (
            <LPMPhaseColumn
              key={phase.id}
              phase={phase}
              tasks={filteredTasks.filter(t => t.phase_id === phase.id).sort((a, b) => a.sort_order - b.sort_order)}
              allTasks={tasks}
              phaseProgress={getPhaseProgress(phase.id)}
              onTaskClick={onTaskClick}
              onAddTask={onAddTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="w-[280px] rotate-2 opacity-90">
              <LPMTaskCard task={activeTask} onClick={() => {}} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
