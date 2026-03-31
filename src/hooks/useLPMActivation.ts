import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { LPMProjectSettings } from '@/types/lpm';

const sb: any = supabase;

export function useLPMActivation(mandateId: string | undefined) {
  const [isActivating, setIsActivating] = useState(false);
  const [projectSettings, setProjectSettings] = useState<LPMProjectSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useTranslation('lpm');
  const navigate = useNavigate();

  const loadProjectSettings = async () => {
    if (!mandateId) return null;
    setIsLoading(true);
    try {
      const { data, error } = await sb
        .from('lpm_project_settings')
        .select('*')
        .eq('mandate_id', mandateId)
        .maybeSingle();

      if (error) throw error;
      setProjectSettings(data);
      return data as LPMProjectSettings | null;
    } catch (error) {
      console.error('Error loading LPM project settings:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const activateProject = async () => {
    if (!mandateId || !user) return;
    setIsActivating(true);

    try {
      // 1. Get user's organization
      const { data: orgUser } = await sb
        .from('organization_users')
        .select('organization_id')
        .eq('user_id', user.id)
        .limit(1)
        .single();

      if (!orgUser) throw new Error('No organization found');
      const orgId = orgUser.organization_id;

      // 2. Find the accepted RFP invitation for this mandate
      const { data: mandate } = await sb
        .from('mandates')
        .select('id, source_rfp_id')
        .eq('id', mandateId)
        .single();

      if (!mandate?.source_rfp_id) {
        toast({ title: t('noAwardedProposal'), variant: 'destructive' });
        return;
      }

      // 3. Find the accepted invitation
      const { data: invitation } = await sb
        .from('rfp_invitations')
        .select('id, anbieter_id, rfp_id')
        .eq('rfp_id', mandate.source_rfp_id)
        .eq('status', 'accepted')
        .maybeSingle();

      if (!invitation) {
        toast({ title: t('noAwardedProposal'), variant: 'destructive' });
        return;
      }

      // 4. Get the awarded anbieter's board data
      const { data: rfpBoard } = await sb
        .from('anbieter_rfp_boards')
        .select('id, board_data')
        .eq('rfp_id', invitation.rfp_id)
        .eq('anbieter_id', invitation.anbieter_id)
        .maybeSingle();

      if (!rfpBoard?.board_data) {
        toast({ title: t('noAwardedProposal'), variant: 'destructive' });
        return;
      }

      const boardData = rfpBoard.board_data as any;

      // 5. Create project settings
      const { data: settings, error: settingsError } = await sb
        .from('lpm_project_settings')
        .insert({
          mandate_id: mandateId,
          is_active: true,
          activated_at: new Date().toISOString(),
          activated_by: user.id,
          awarded_anbieter_id: invitation.anbieter_id,
          awarded_rfp_board_id: rfpBoard.id,
          organization_id: orgId,
        })
        .select()
        .single();

      if (settingsError) throw settingsError;

      // 6. Extract buckets/phases and work packages from board_data
      const buckets = boardData.buckets || boardData.phases || [];
      const workPackages = boardData.workPackages || boardData.work_packages || [];

      // 7. Create LPM phases from buckets
      const phaseMap = new Map<string, string>(); // old bucket id -> new phase id

      for (let i = 0; i < buckets.length; i++) {
        const bucket = buckets[i];
        const { data: phase, error: phaseError } = await sb
          .from('lpm_phases')
          .insert({
            mandate_id: mandateId,
            title: bucket.title || bucket.name || `Phase ${i + 1}`,
            description: bucket.description || null,
            sort_order: bucket.position ?? i,
            color: bucket.color || '#6366f1',
            organization_id: orgId,
          })
          .select()
          .single();

        if (phaseError) throw phaseError;
        phaseMap.set(bucket.id, phase.id);
      }

      // 8. Create LPM tasks from work packages
      for (let i = 0; i < workPackages.length; i++) {
        const wp = workPackages[i];
        const bucketId = wp.bucket_id || wp.phase_id;
        const phaseId = phaseMap.get(bucketId);

        if (!phaseId) continue; // Skip if no matching phase

        // Build description from scope sections
        const descParts: string[] = [];
        if (wp.in_scope && Array.isArray(wp.in_scope) && wp.in_scope.length > 0) {
          descParts.push('**In Scope:**\n' + wp.in_scope.map((s: string) => `- ${s}`).join('\n'));
        }
        if (wp.out_of_scope && Array.isArray(wp.out_of_scope) && wp.out_of_scope.length > 0) {
          descParts.push('**Out of Scope:**\n' + wp.out_of_scope.map((s: string) => `- ${s}`).join('\n'));
        }
        if (wp.assumptions) {
          descParts.push('**Assumptions:**\n' + wp.assumptions);
        }

        await sb
          .from('lpm_tasks')
          .insert({
            mandate_id: mandateId,
            phase_id: phaseId,
            title: wp.title || `Work Package ${i + 1}`,
            description: descParts.length > 0 ? descParts.join('\n\n') : wp.description || null,
            status: 'not_started',
            priority: 'medium',
            sort_order: wp.position ?? i,
            timesheet_code: wp.timesheet_code || null,
            organization_id: orgId,
            created_by: user.id,
          });
      }

      setProjectSettings(settings);
      toast({ title: t('activationSuccess') });
      navigate(`/mandates/${mandateId}/project`);
    } catch (error) {
      console.error('Error activating LPM project:', error);
      toast({ title: t('activationError'), variant: 'destructive' });
    } finally {
      setIsActivating(false);
    }
  };

  return {
    projectSettings,
    isLoading,
    isActivating,
    loadProjectSettings,
    activateProject,
  };
}
