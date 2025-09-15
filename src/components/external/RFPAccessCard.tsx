import React, { useState } from 'react';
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
  const { isProvider } = useUserProfile();
  const [isMarkingFinal, setIsMarkingFinal] = useState(false);

  const handleMarkAllFinal = async () => {
    setIsMarkingFinal(true);
    try {
      // Get the current external user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Get external user ID
      const { data: externalUser } = await supabase
        .from('external_users')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!externalUser) throw new Error('External user not found');

      // Get anbieter board data to extract work package IDs
      const { data: boardData } = await supabase
        .from('anbieter_rfp_boards')
        .select('board_data')
        .eq('rfp_id', invitation.rfp_id)
        .eq('anbieter_id', invitation.anbieter.id)
        .single();

      if (!boardData) throw new Error('Board data not found');

      // Extract work package IDs from board_data
      const boardJson = boardData.board_data as any;
      const workPackages = boardJson?.work_packages || boardJson?.workPackages || [];
      
      if (workPackages.length === 0) {
        toast.error('No work packages found in the board');
        return;
      }

      // Check existing submissions
      const { data: existingSubmissions } = await supabase
        .from('external_work_package_submissions')
        .select('work_package_id')
        .eq('rfp_invitation_id', invitation.id);

      const existingWpIds = existingSubmissions?.map(s => s.work_package_id) || [];

      // Create mock submissions for missing work packages
      const newSubmissions = workPackages
        .filter(wp => !existingWpIds.includes(wp.id))
        .map(wp => {
          // Create mock pricing data based on pricing type
          let mockPricingData = {};
          
          if (wp.pricing_type === 'festpreis' || wp.pricing === 'Festpreis') {
            mockPricingData = {
              fixed_fee: "1000,00"
            };
          } else {
            mockPricingData = {
              rate_partner: "500,00",
              rate_associate: "300,00",
              rate_junior: "200,00"
            };
          }

          return {
            external_user_id: externalUser.id,
            rfp_invitation_id: invitation.id,
            work_package_id: wp.id,
            pricing_data: mockPricingData,
            question_answers: {},
            status: 'final',
            submitted_at: new Date().toISOString(),
            progress_percentage: 100
          };
        });

      // Insert new submissions if any
      if (newSubmissions.length > 0) {
        const { error: insertError } = await supabase
          .from('external_work_package_submissions')
          .insert(newSubmissions);

        if (insertError) throw insertError;
      }

      // Update all existing submissions to final status
      const { error: updateError } = await supabase
        .from('external_work_package_submissions')
        .update({ 
          status: 'final',
          submitted_at: new Date().toISOString(),
          progress_percentage: 100
        })
        .eq('rfp_invitation_id', invitation.id);

      if (updateError) throw updateError;

      toast.success(`All work packages marked as final (${workPackages.length} work packages processed)`);
    } catch (error) {
      console.error('Error marking work packages as final:', error);
      toast.error('Failed to mark work packages as final: ' + error.message);
    } finally {
      setIsMarkingFinal(false);
    }
  };
  const getStatusInfo = () => {
    switch (invitation.status) {
      case 'pending':
        return { 
          status: 'ready', 
          label: 'Ready to Start', 
          variant: 'default', 
          icon: FileText,
          progress: 25,
          description: 'Conflict check completed, ready to begin proposal'
        };
      case 'accessed':
        return { 
          status: 'in_progress', 
          label: 'In Progress', 
          variant: 'secondary', 
          icon: Eye,
          progress: 60,
          description: 'Currently working on proposal'
        };
      case 'submitted':
        return { 
          status: 'submitted', 
          label: 'Submitted', 
          variant: 'default', 
          icon: Send,
          progress: 100,
          description: 'Proposal has been submitted'
        };
      case 'completed':
        return { 
          status: 'completed', 
          label: 'Completed', 
          variant: 'default', 
          icon: CheckCircle,
          progress: 100,
          description: 'RFP process completed'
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
    
    if (daysUntil < 0) return { status: 'overdue', days: Math.abs(daysUntil), urgent: true };
    if (daysUntil <= 2) return { status: 'urgent', days: daysUntil, urgent: true };
    return { status: 'normal', days: daysUntil, urgent: false };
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
              {invitation.invitation_title || 'RFP Proposal'}
            </CardTitle>
            <CardDescription className="text-sm">
              {invitation.invitation_description || 'Request for Proposal'}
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
            <span>{statusInfo.progress}%</span>
          </div>
          <Progress value={statusInfo.progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="text-green-600">Conflict Check ✓</span>
            <span className={statusInfo.progress >= 60 ? 'text-blue-600 font-medium' : 'text-muted-foreground'}>
              RFP Work
            </span>
            <span className={statusInfo.progress === 100 ? 'text-green-600 font-medium' : 'text-muted-foreground'}>
              Submission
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
                Start Proposal
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 mr-2" />
                Continue Working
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
              Submit Proposal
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
        </div>

        {/* Status Description */}
        <div className="text-xs text-muted-foreground bg-white/50 p-2 rounded border">
          {statusInfo.description}
        </div>
      </CardContent>
    </Card>
  );
}