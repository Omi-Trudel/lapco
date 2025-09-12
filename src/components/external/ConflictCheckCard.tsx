import React, { useState } from 'react';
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
import type { RFPInvitation } from '@/types';

interface ConflictCheckCardProps {
  invitation: RFPInvitation;
  onStartConflictCheck: (invitation: RFPInvitation) => void;
}

export function ConflictCheckCard({ invitation, onStartConflictCheck }: ConflictCheckCardProps) {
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

      toast.success('All work packages marked as final');
    } catch (error) {
      console.error('Error marking work packages as final:', error);
      toast.error('Failed to mark work packages as final');
    } finally {
      setIsMarkingFinal(false);
    }
  };
  const getConflictStatus = () => {
    if (!invitation.conflict_check_required) {
      return { status: 'not_required', label: 'Not Required', variant: 'outline', icon: CheckCircle };
    }
    
    if (invitation.conflict_check_completed) {
      if (invitation.status === 'conflict_identified') {
        return { status: 'conflict_identified', label: 'Conflict Identified', variant: 'destructive', icon: AlertTriangle };
      }
      return { status: 'completed', label: 'Completed', variant: 'default', icon: CheckCircle };
    }
    
    return { status: 'pending', label: 'Pending', variant: 'secondary', icon: Clock };
  };

  const getDeadlineStatus = (deadline?: string) => {
    if (!deadline) return null;
    
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const daysUntil = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil < 0) return { status: 'overdue', days: Math.abs(daysUntil), urgent: true };
    if (daysUntil <= 2) return { status: 'urgent', days: daysUntil, urgent: true };
    return { status: 'normal', days: daysUntil, urgent: false };
  };

  const conflictStatus = getConflictStatus();
  const deadlineStatus = getDeadlineStatus(invitation.einreichungsfrist);
  const StatusIcon = conflictStatus.icon;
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
              Conflict Check
            </CardTitle>
            <CardDescription className="text-sm">
              {invitation.invitation_title || 'RFP Proposal'}
            </CardDescription>
          </div>
          <Badge variant={conflictStatus.variant as any} className="flex items-center gap-1">
            <StatusIcon className="w-3 h-3" />
            {conflictStatus.label}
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
            <span>Invited: {new Date(invitation.invited_at).toLocaleDateString()}</span>
          </div>
          {deadlineStatus && (
            <div className={`flex items-center gap-2 ${deadlineStatus.urgent ? 'text-red-600' : 'text-muted-foreground'}`}>
              <Clock className="w-4 h-4" />
              <span>
                Deadline: {deadlineStatus.status === 'overdue' 
                  ? `${deadlineStatus.days} days overdue` 
                  : `${deadlineStatus.days} days remaining`}
              </span>
            </div>
          )}
        </div>

        {/* Process Flow Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span>{isCompleted ? '100%' : isPending ? '0%' : '50%'}</span>
          </div>
          <Progress 
            value={isCompleted ? 100 : isPending ? 0 : 50} 
            className="h-2"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className={isPending ? 'text-orange-600 font-medium' : 'text-green-600'}>
              Conflict Check
            </span>
            <span className={isCompleted && !hasConflict ? 'text-blue-600 font-medium' : 'text-muted-foreground'}>
              RFP Access
            </span>
            <span className="text-muted-foreground">Submission</span>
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
              Start Conflict Check
            </Button>
          )}
          
          {isProvider && (
            <Button 
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90 transition-all duration-300"
              onClick={handleMarkAllFinal}
              disabled={isMarkingFinal}
            >
              <Check className="w-4 h-4 mr-2" />
              {isMarkingFinal ? 'Marking Final...' : 'Mark all Final'}
            </Button>
          )}
          
          {hasConflict && (
            <div className="space-y-2">
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center gap-2 text-red-800">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Conflict Identified</span>
                </div>
                <p className="text-xs text-red-600 mt-1">
                  Please contact the client directly to resolve this conflict.
                </p>
              </div>
            </div>
          )}
          
          {isCompleted && !hasConflict && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-green-800">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Conflict Check Complete</span>
              </div>
              <p className="text-xs text-green-600 mt-1">
                No conflicts identified. You can now access the RFP.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}