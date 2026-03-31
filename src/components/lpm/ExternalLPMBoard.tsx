import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LPMPhase, LPMTask } from '@/types/lpm';
import { LPMBoard } from './LPMBoard';
import { LPMTaskDrawer } from './LPMTaskDrawer';
import { LPMPresenceAvatars } from './LPMPresenceAvatars';
import { PresenceUser } from '@/hooks/useLPMPresence';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import { useState } from 'react';

interface ExternalLPMBoardProps {
  mandateId: string;
  phases: LPMPhase[];
  tasks: LPMTask[];
  orgId: string;
  userId: string;
  presenceUsers: PresenceUser[];
  onTaskUpdate: (updates: Partial<LPMTask> & { id: string }) => Promise<void>;
}

export function ExternalLPMBoard({
  mandateId,
  phases,
  tasks,
  orgId,
  userId,
  presenceUsers,
  onTaskUpdate,
}: ExternalLPMBoardProps) {
  const { t } = useTranslation('lpm');
  const [selectedTask, setSelectedTask] = useState<LPMTask | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Filter to shared tasks only
  const sharedTasks = useMemo(
    () => tasks.filter((t) => t.visibility === 'shared'),
    [tasks]
  );

  const handleTaskClick = (task: LPMTask) => {
    setSelectedTask(task);
    setDrawerOpen(true);
  };

  // No-op handlers — external users cannot add or move tasks
  const noOpAddTask = () => {};
  const noOpMoveTask = () => {};

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Alert variant="default" className="flex-1">
          <Info className="h-4 w-4" />
          <AlertDescription>{t('external.restricted')}</AlertDescription>
        </Alert>
        <div className="ml-4">
          <LPMPresenceAvatars users={presenceUsers} />
        </div>
      </div>

      <LPMBoard
        mandateId={mandateId}
        phases={phases}
        tasks={sharedTasks}
        onTaskClick={handleTaskClick}
        onAddTask={noOpAddTask}
        onMoveTask={noOpMoveTask}
      />

      <LPMTaskDrawer
        task={selectedTask}
        allTasks={sharedTasks}
        mandateId={mandateId}
        orgId={orgId}
        userId={userId}
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedTask(null);
        }}
        onUpdate={onTaskUpdate}
      />
    </div>
  );
}
