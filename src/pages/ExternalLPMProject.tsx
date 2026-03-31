import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useExternalAuth } from '@/hooks/useExternalAuth';
import { useLPMPhases } from '@/hooks/useLPMPhases';
import { useLPMTasks } from '@/hooks/useLPMTasks';
import { useLPMRealtime } from '@/hooks/useLPMRealtime';
import { useLPMPresence } from '@/hooks/useLPMPresence';
import { ExternalLPMBoard } from '@/components/lpm/ExternalLPMBoard';
import { LPMTask } from '@/types/lpm';
import { useToast } from '@/hooks/use-toast';

const sb: any = supabase;

export default function ExternalLPMProject() {
  const { id: mandateId } = useParams();
  const { user, externalUser, loading: authLoading } = useExternalAuth();
  const navigate = useNavigate();
  const { t } = useTranslation(['lpm', 'common']);
  const { toast } = useToast();

  const [mandateData, setMandateData] = useState<any>(null);
  const [isLoadingMandate, setIsLoadingMandate] = useState(true);

  const { phases, isLoading: phasesLoading } = useLPMPhases(mandateId);
  const { tasks, isLoading: tasksLoading, updateTask } = useLPMTasks(mandateId);

  // Realtime + Presence
  useLPMRealtime(mandateId);
  const { presenceUsers } = useLPMPresence(
    mandateId,
    user?.id,
    externalUser?.name || user?.email || 'External User'
  );

  useEffect(() => {
    if (!authLoading && !user) navigate('/external/auth');
  }, [user, authLoading]);

  useEffect(() => {
    if (!mandateId || !user) return;
    const load = async () => {
      setIsLoadingMandate(true);
      const { data: mandate } = await sb
        .from('mandates')
        .select('id, title')
        .eq('id', mandateId)
        .single();
      setMandateData(mandate);
      setIsLoadingMandate(false);
    };
    load();
  }, [mandateId, user]);

  const handleTaskUpdate = async (updates: Partial<LPMTask> & { id: string }) => {
    try {
      await updateTask.mutateAsync(updates as any);
    } catch (e) {
      toast({ title: t('errors.taskUpdateFailed'), variant: 'destructive' });
    }
  };

  const isLoading = authLoading || isLoadingMandate || phasesLoading || tasksLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">{t('common:loading', 'Laden...')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-2xl mx-auto p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/external/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('external.backToDashboard')}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {mandateData?.title || t('external.title')}
            </h1>
            <p className="text-sm text-muted-foreground">{t('external.title')}</p>
          </div>
        </div>

        {/* Board */}
        <ExternalLPMBoard
          mandateId={mandateId!}
          phases={phases}
          tasks={tasks}
          orgId={externalUser?.anbieter?.id || ''}
          userId={user?.id || ''}
          presenceUsers={presenceUsers}
          onTaskUpdate={handleTaskUpdate}
        />
      </div>
    </div>
  );
}
