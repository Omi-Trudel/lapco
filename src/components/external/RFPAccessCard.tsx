import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  FileText, 
  Eye, 
  Send, 
  CheckCircle, 
  Clock,
  Calendar,
  Building,
  ArrowRight,
  Check
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { RFPInvitation } from '@/types';

interface RFPAccessCardProps {
  invitation: RFPInvitation;
  onAccessRFP: (invitation: RFPInvitation) => void;
  onSubmitProposal: (invitation: RFPInvitation) => void;
  submitting?: boolean;
}

export function RFPAccessCard({ invitation, onAccessRFP, onSubmitProposal, submitting }: RFPAccessCardProps) {
  const { t } = useTranslation(['external']);
  const { isProvider } = useUserProfile();
  const [isMarkingFinal, setIsMarkingFinal] = useState(false);

  const handleMarkAllFinal = async () => {
    setIsMarkingFinal(true);
    try {
      // Update only existing non-final work package submissions to final status
      const { data: updatedSubmissions, error } = await supabase
        .from('external_work_package_submissions')
        .update({ 
          status: 'final',
          submitted_at: new Date().toISOString(),
          progress_percentage: 100
        })
        .eq('rfp_invitation_id', invitation.id)
        .neq('status', 'final')
        .select('id');

      if (error) throw error;

      const updateCount = updatedSubmissions?.length || 0;
      toast.success(`${updateCount} ${t('rfpAccess.actions.markAllFinal')}`);
    } catch (error) {
      console.error('Error marking work packages as final:', error);
      toast.error(t('board.errors.saveFailed') + ': ' + (error as Error).message);
    } finally {
      setIsMarkingFinal(false);
    }
  };
  const getStatusInfo = () => {
    switch (invitation.status) {
      case 'pending':
        return { 
          status: 'ready', 
          label: t('rfpAccess.status.ready'), 
          variant: 'default', 
          icon: FileText,
          progress: 25,
          description: t('rfpAccess.status.readyDesc')
        };
      case 'accessed':
        return { 
          status: 'in_progress', 
          label: t('rfpAccess.status.inProgress'), 
          variant: 'secondary', 
          icon: Eye,
          progress: 60,
          description: t('rfpAccess.status.inProgressDesc')
        };
      case 'submitted':
        return { 
          status: 'submitted', 
          label: t('rfpAccess.status.submitted'), 
          variant: 'default', 
          icon: Send,
          progress: 100,
          description: t('rfpAccess.status.submittedDesc')
        };
      case 'completed':
        return { 
          status: 'completed', 
          label: t('rfpAccess.status.completed'), 
          variant: 'default', 
          icon: CheckCircle,
          progress: 100,
          description: t('rfpAccess.status.completedDesc')
        };
      default:
        return { 
          status: 'unknown', 
          label: invitation.status, 
          variant: 'outline', 
          icon: Clock,
          progress: 0,
          description: 'Status unknown'
        };
    }
  };

  const getDeadlineStatus = (deadline?: string) => {
    if (!deadline) return null;
    
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysUntil = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil < 0) return { status: 'overdue', days: Math.abs(daysUntil), urgent: true, label: t('rfpAccess.daysOverdue', { days: Math.abs(daysUntil) }) };
    if (daysUntil <= 2) return { status: 'urgent', days: daysUntil, urgent: true, label: t('rfpAccess.daysRemaining', { days: daysUntil }) };
    return { status: 'normal', days: daysUntil, urgent: false, label: t('rfpAccess.daysRemaining', { days: daysUntil }) };
  };

  const statusInfo = getStatusInfo();
  const deadlineStatus = getDeadlineStatus(invitation.einreichungsfrist);
  const StatusIcon = statusInfo.icon;
  const isSubmitted = ['submitted', 'completed'].includes(invitation.status);
  const isAccessible = invitation.rfps.status !== 'closed';
  const canSubmit = !isSubmitted && isAccessible && invitation.conflict_check_completed;

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-blue-200 bg-blue-50/50">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              {invitation.invitation_title || t('rfpAccess.title')}
            </CardTitle>
            <CardDescription className="text-sm">
              {invitation.invitation_description || t('rfpAccess.description')}
            </CardDescription>
          </div>
          <Badge variant={statusInfo.variant as any} className="flex items-center gap-1">
            <StatusIcon className="w-3 h-3" />
            {statusInfo.label}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* RFP Details */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building className="w-4 h-4" />
            <span>{invitation.anbieter.name}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>{t('rfpAccess.invited')}: {new Date(invitation.invited_at).toLocaleDateString()}</span>
          </div>
          {deadlineStatus && (
            <div className={`flex items-center gap-2 ${deadlineStatus.urgent ? 'text-red-600' : 'text-muted-foreground'}`}>
              <Clock className="w-4 h-4" />
              <span>
                {t('rfpAccess.deadline')}: {deadlineStatus.label}
              </span>
            </div>
          )}
        </div>

        {/* Process Flow Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t('rfpAccess.progress')}</span>
            <span>{statusInfo.progress}%</span>
          </div>
          <Progress value={statusInfo.progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="text-green-600">{t('rfpAccess.conflictCheckDone')}</span>
            <span className={statusInfo.progress >= 60 ? 'text-blue-600 font-medium' : 'text-muted-foreground'}>
              {t('rfpAccess.rfpWork')}
            </span>
            <span className={statusInfo.progress === 100 ? 'text-green-600 font-medium' : 'text-muted-foreground'}>
              {t('rfpAccess.submission')}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <Button 
            className="w-full"
            onClick={() => onAccessRFP(invitation)}
            disabled={!isAccessible}
            variant={invitation.status === 'pending' ? 'default' : 'secondary'}
          >
            {invitation.status === 'pending' ? (
              <>
                <FileText className="w-4 h-4 mr-2" />
                {t('rfpAccess.actions.startProposal')}
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 mr-2" />
                {t('rfpAccess.actions.continueWorking')}
              </>
            )}
          </Button>
          
          {canSubmit && (
            <Button 
              variant="outline"
              className="w-full border-green-600 text-green-600 hover:bg-green-50" 
              onClick={() => onSubmitProposal(invitation)}
              disabled={submitting}
            >
              <Send className="w-4 h-4 mr-2" />
              {t('rfpAccess.actions.submitProposal')}
            </Button>
          )}
          
          {isProvider && (
            <Button 
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300"
              onClick={handleMarkAllFinal}
              disabled={isMarkingFinal}
            >
              <Check className="w-4 h-4 mr-2" />
              {isMarkingFinal ? t('rfpAccess.actions.markingFinal') : t('rfpAccess.actions.markAllFinal')}
            </Button>
          )}
        </div>

        {/* Status Description */}
        <div className="text-xs text-muted-foreground bg-white/50 p-2 rounded border">
          {statusInfo.description}
        </div>
      </CardContent>
    </Card>
  );
}