import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Calendar,
  Building,
  AlertCircle,
  Check
} from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { getConflictStatus, getDeadlineStatus } from '@/domain/external';
import type { RFPInvitation } from '@/types';

interface ConflictCheckCardProps {
  invitation: RFPInvitation;
  onStartConflictCheck: (invitation: RFPInvitation) => void;
}

export function ConflictCheckCard({ invitation, onStartConflictCheck }: ConflictCheckCardProps) {
  const { t } = useTranslation(['external']);
  const { isProvider } = useUserProfile();
  const [isMarkingFinal, setIsMarkingFinal] = useState(false);

  const handleMarkAllFinal = async () => {
    setIsMarkingFinal(true);
    try {
      // Update all work package submissions for this RFP invitation to final status
      const { error } = await supabase
        .from('external_work_package_submissions')
        .update({ status: 'final' })
        .eq('rfp_invitation_id', invitation.id);

      if (error) throw error;

      toast.success(t('rfpAccess.actions.markAllFinal'));
    } catch (error) {
      console.error('Error marking work packages as final:', error);
      toast.error(t('board.errors.saveFailed'));
    } finally {
      setIsMarkingFinal(false);
    }
  };
  // Use domain functions for conflict status
  const conflictStatus = getConflictStatus(invitation);
  const deadlineStatus = getDeadlineStatus(invitation.einreichungsfrist, Date.now());
  
  // Map conflict status to icon
  const StatusIcon = conflictStatus.status === 'conflict_identified' 
    ? AlertTriangle 
    : conflictStatus.status === 'completed' 
      ? CheckCircle 
      : Clock;

  const isPending = conflictStatus.status === 'pending';
  const isCompleted = conflictStatus.status === 'completed';
  const hasConflict = conflictStatus.status === 'conflict_identified';

  return (
    <Card className={`hover:shadow-lg transition-all duration-200 ${isPending ? 'border-orange-200 bg-orange-50/50' : hasConflict ? 'border-red-200 bg-red-50/50' : 'border-green-200 bg-green-50/50'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              {t('conflictCheck.title')}
            </CardTitle>
            <CardDescription className="text-sm">
              {invitation.invitation_title || t('rfpAccess.title')}
            </CardDescription>
          </div>
          <Badge variant={conflictStatus.variant as any} className="flex items-center gap-1">
            <StatusIcon className="w-3 h-3" />
            {t(`conflictCheck.status.${conflictStatus.status === 'not_required' ? 'notRequired' : conflictStatus.status === 'conflict_identified' ? 'conflictIdentified' : conflictStatus.status}`)}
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
                {t('rfpAccess.deadline')}: {deadlineStatus.status === 'overdue' 
                  ? t('rfpAccess.daysOverdue', { days: deadlineStatus.days })
                  : t('rfpAccess.daysRemaining', { days: deadlineStatus.days })}
              </span>
            </div>
          )}
        </div>

        {/* Process Flow Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t('rfpAccess.progress')}</span>
            <span>{isCompleted ? '100%' : isPending ? '0%' : '50%'}</span>
          </div>
          <Progress 
            value={isCompleted ? 100 : isPending ? 0 : 50} 
            className="h-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className={isPending ? 'text-orange-600 font-medium' : 'text-green-600'}>
              {t('conflictCheck.title')}
            </span>
            <span className={isCompleted && !hasConflict ? 'text-blue-600 font-medium' : 'text-muted-foreground'}>
              {t('rfpAccess.rfpWork')}
            </span>
            <span className="text-muted-foreground">{t('rfpAccess.submission')}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 space-y-2">
          {isPending && (
            <Button 
              className="w-full bg-gradient-primary hover:shadow-professional transition-all duration-300"
              onClick={() => onStartConflictCheck(invitation)}
            >
              <Shield className="w-4 h-4 mr-2" />
              {t('conflictCheck.start')}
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
          
          {hasConflict && (
            <div className="space-y-2">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">{t('conflictCheck.status.conflictIdentified')}</span>
                </div>
                <p className="text-xs text-red-600 mt-1">
                  {t('messages.conflictReportedDesc')}
                </p>
              </div>
            </div>
          )}
          
          {isCompleted && !hasConflict && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-green-800">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">{t('conflictCheck.complete')}</span>
              </div>
              <p className="text-xs text-green-600 mt-1">
                {t('conflictCheck.noConflictsIdentified')}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}