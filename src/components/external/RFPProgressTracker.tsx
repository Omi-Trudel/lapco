import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, AlertTriangle, FileText } from 'lucide-react';

interface WorkPackageStatus {
  id: string;
  title: string;
  status: 'pending' | 'draft' | 'final';
  phase: string;
}

interface RFPProgressTrackerProps {
  invitation: any;
  workPackages: WorkPackageStatus[];
  submissions: Record<string, any>;
  deadline?: string;
}

export function RFPProgressTracker({ 
  invitation, 
  workPackages, 
  submissions, 
  deadline 
}: RFPProgressTrackerProps) {
  const totalPackages = workPackages.length;
  const draftSubmissions = Object.values(submissions).filter(sub => sub?.status === 'draft').length;
  const finalSubmissions = Object.values(submissions).filter(sub => sub?.status === 'final').length;
  const pendingPackages = totalPackages - draftSubmissions - finalSubmissions;
  
  const progressPercentage = Math.round(((draftSubmissions + finalSubmissions) / totalPackages) * 100);
  const completionPercentage = Math.round((finalSubmissions / totalPackages) * 100);
  
  const isOverdue = deadline && new Date() > new Date(deadline);
  const daysUntilDeadline = deadline ? Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Proposal Progress</span>
          {deadline && (
            <Badge variant={isOverdue ? "destructive" : daysUntilDeadline && daysUntilDeadline <= 2 ? "secondary" : "outline"}>
              {isOverdue ? (
                <>
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Overdue
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 mr-1" />
                  {daysUntilDeadline} days left
                </>
              )}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Overall Progress</span>
            <span>{progressPercentage}% started</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Completion Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Completed Submissions</span>
            <span>{completionPercentage}% final</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <FileText className="w-4 h-4 text-blue-500 mr-1" />
              <span className="text-lg font-semibold">{pendingPackages}</span>
            </div>
            <p className="text-xs text-muted-foreground">Not Started</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Clock className="w-4 h-4 text-amber-500 mr-1" />
              <span className="text-lg font-semibold">{draftSubmissions}</span>
            </div>
            <p className="text-xs text-muted-foreground">In Progress</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-lg font-semibold">{finalSubmissions}</span>
            </div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
        </div>

        {/* Recommendations */}
        {pendingPackages > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>Next steps:</strong> You have {pendingPackages} work packages to review. 
              Start with the earliest phases to maintain project flow.
            </p>
          </div>
        )}

        {draftSubmissions > 0 && finalSubmissions < totalPackages && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-sm text-amber-800">
              <strong>Remember:</strong> You have {draftSubmissions} draft submissions. 
              Review and finalize them before the deadline.
            </p>
          </div>
        )}

        {finalSubmissions === totalPackages && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-800">
              <strong>Excellent!</strong> All work packages are completed. 
              You can now submit your complete proposal.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}