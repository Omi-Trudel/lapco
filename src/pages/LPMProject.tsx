import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useLPMPhases } from '@/hooks/useLPMPhases';
import { useLPMTasks } from '@/hooks/useLPMTasks';
import { useLPMRealtime } from '@/hooks/useLPMRealtime';
import { useLPMPresence } from '@/hooks/useLPMPresence';
import { LPMBoard } from '@/components/lpm/LPMBoard';
import { LPMTaskDrawer } from '@/components/lpm/LPMTaskDrawer';
import { LPMPresenceAvatars } from '@/components/lpm/LPMPresenceAvatars';
import { LPMTask } from '@/types/lpm';
import { useToast } from '@/hooks/use-toast';

const sb: any = supabase;

export default function LPMProject() {
  const { id: mandateId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation(['lpm', 'common']);
  const { toast } = useToast();

  const [mandateData, setMandateData] = useState<any>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [isLoadingMandate, setIsLoadingMandate] = useState(true);
  const [selectedTask, setSelectedTask] = useState<LPMTask | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { phases, isLoading: phasesLoading } = useLPMPhases(mandateId);
  const { tasks, isLoading: tasksLoading, createTask, updateTask } = useLPMTasks(mandateId);

  // Realtime + Presence
  useLPMRealtime(mandateId);
  const { presenceUsers } = useLPMPresence(mandateId, user?.id, user?.email || 'User');

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading]);

  useEffect(() => {
    if (!mandateId || !user) return;
    const load = async () => {
      setIsLoadingMandate(true);
      const { data: mandate } = await sb
        .from('mandates')
        .select('*')
        .eq('id', mandateId)
        .single();
      setMandateData(mandate);

      const { data: orgUser } = await sb
        .from('organization_users')
        .select('organization_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();
      setOrgId(orgUser?.organization_id || null);
      setIsLoadingMandate(false);
    };
    load();
  }, [mandateId, user]);

  const handleAddTask = async (phaseId: string, title: string) => {
    if (!mandateId || !orgId || !user) return;
    const phaseTasks = tasks.filter(t => t.phase_id === phaseId && !t.parent_task_id);
    try {
      await createTask.mutateAsync({
        mandate_id: mandateId,
        phase_id: phaseId,
        title,
        status: 'not_started',
        priority: 'medium',
        sort_order: phaseTasks.length,
        organization_id: orgId,
        created_by: user.id,
      } as any);
    } catch (e) {
      toast({ title: t('errors.taskCreateFailed'), variant: 'destructive' });
    }
  };

  const handleMoveTask = async (taskId: string, newPhaseId: string, newSortOrder: number) => {
    try {
      await updateTask.mutateAsync({
        id: taskId,
        phase_id: newPhaseId,
        sort_order: newSortOrder,
      } as any);
    } catch (e) {
      toast({ title: t('errors.taskUpdateFailed'), variant: 'destructive' });
    }
  };

  const handleTaskClick = (task: LPMTask) => {
    setSelectedTask(task);
    setDrawerOpen(true);
  };

  const handleTaskUpdate = async (updates: Partial<LPMTask> & { id: string }) => {
    try {
      await updateTask.mutateAsync(updates as any);
      // Update local selected task for immediate UI feedback
      if (selectedTask && updates.id === selectedTask.id) {
        setSelectedTask(prev => prev ? { ...prev, ...updates } : null);
      }
    } catch (e) {
      toast({ title: t('errors.taskUpdateFailed'), variant: 'destructive' });
    }
  };

  const isLoading = authLoading || isLoadingMandate || phasesLoading || tasksLoading;

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">
            <div className="text-center text-muted-foreground">{t('common:loading', 'Laden...')}</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => navigate(`/mandates/${mandateId}`)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t('backToMandate')}
              </Button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">
                  {mandateData?.title || t('projectManagement')}
                </h1>
                <p className="text-sm text-muted-foreground">{t('projectManagement')}</p>
              </div>
              <LPMPresenceAvatars users={presenceUsers} />
            </div>

            {/* Board */}
            <LPMBoard
              mandateId={mandateId!}
              phases={phases}
              tasks={tasks}
              onTaskClick={handleTaskClick}
              onAddTask={handleAddTask}
              onMoveTask={handleMoveTask}
            />
          </div>
        </main>
      </div>

      {/* Task Drawer */}
      <LPMTaskDrawer
        task={selectedTask}
        allTasks={tasks}
        mandateId={mandateId!}
        orgId={orgId || ''}
        userId={user?.id || ''}
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setSelectedTask(null); }}
        onUpdate={handleTaskUpdate}
      />
    </div>
  );
}
