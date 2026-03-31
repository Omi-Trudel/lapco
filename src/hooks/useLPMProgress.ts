import { useMemo } from 'react';
import { LPMTask, LPMPhase, LPMSummaryStats, LPMTaskStatus } from '@/types/lpm';

export function useLPMProgress(tasks: LPMTask[], phases: LPMPhase[]) {
  const topLevelTasks = useMemo(
    () => tasks.filter(t => !t.parent_task_id),
    [tasks]
  );

  const getTaskProgress = (task: LPMTask): number => {
    if (task.progress_calculation_mode === 'subtask_based') {
      const children = tasks.filter(t => t.parent_task_id === task.id);
      if (children.length === 0) return task.progress_percentage;
      return Math.round(children.reduce((sum, c) => sum + c.progress_percentage, 0) / children.length);
    }
    return task.progress_percentage;
  };

  const getPhaseProgress = (phaseId: string): number => {
    const phaseTasks = topLevelTasks.filter(t => t.phase_id === phaseId);
    if (phaseTasks.length === 0) return 0;
    return Math.round(phaseTasks.reduce((sum, t) => sum + getTaskProgress(t), 0) / phaseTasks.length);
  };

  const overallProgress = useMemo(() => {
    if (phases.length === 0) return 0;
    return Math.round(phases.reduce((sum, p) => sum + getPhaseProgress(p.id), 0) / phases.length);
  }, [phases, topLevelTasks, tasks]);

  const summary: LPMSummaryStats = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    const openTasks = topLevelTasks.filter(t => t.status !== 'completed').length;
    const overdueTasks = topLevelTasks.filter(
      t => t.due_date && t.due_date < today && t.status !== 'completed'
    ).length;

    const upcomingTasks = topLevelTasks
      .filter(t => t.due_date && t.status !== 'completed')
      .sort((a, b) => (a.due_date! > b.due_date! ? 1 : -1));

    const nextDeadline = upcomingTasks.length > 0
      ? { date: upcomingTasks[0].due_date!, title: upcomingTasks[0].title }
      : null;

    const tasksByStatus: Record<LPMTaskStatus, number> = {
      not_started: 0,
      in_progress: 0,
      in_review: 0,
      completed: 0,
      on_hold: 0,
    };
    topLevelTasks.forEach(t => {
      tasksByStatus[t.status] = (tasksByStatus[t.status] || 0) + 1;
    });

    return { overallProgress, openTasks, overdueTasks, nextDeadline, tasksByStatus };
  }, [topLevelTasks, overallProgress]);

  return {
    overallProgress,
    getPhaseProgress,
    getTaskProgress,
    summary,
  };
}
