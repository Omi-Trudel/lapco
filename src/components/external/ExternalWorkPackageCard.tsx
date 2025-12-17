import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit3 } from 'lucide-react';
import { StandardWorkPackage } from '@/types/workpackage';
import { getPricingTypeEnglish } from '@/constants/pricingTypes';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/badge';

interface ExternalSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  submitted_at?: string;
}

interface Props {
  workPackage: StandardWorkPackage;
  submission?: ExternalSubmission;
  onEdit: (workPackage: StandardWorkPackage) => void;
}

export function ExternalWorkPackageCard({ workPackage, submission, onEdit }: Props) {
  const status = submission?.status || 'open';
  const isFinal = status === 'final';

  const getPricingTypeBadge = () => {
    return (
      <Badge variant="secondary" className="text-xs">
        {getPricingTypeEnglish(workPackage.fee_model || workPackage.pricing || workPackage.pricing_type)}
      </Badge>
    );
  };

  return (
    <Card className="h-full cursor-pointer hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-medium text-sm leading-tight mb-2">
              {workPackage.title}
            </h4>
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={status} language="en" size="sm" />
              {getPricingTypeBadge()}
            </div>
          </div>
        </div>
        
        {workPackage.description && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
            {workPackage.description}
          </p>
        )}
        
        {/* Add scope counts for bidders */}
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span>In Scope: {workPackage.in_scope?.length > 0 ? workPackage.in_scope.filter(item => item.trim()).length : 0}</span>
          <span>Out of Scope: {workPackage.out_of_scope?.length > 0 ? workPackage.out_of_scope.filter(item => item.trim()).length : 0}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onEdit(workPackage)}
            className="text-xs"
          >
            <Edit3 className="w-3 h-3 mr-1" />
            {isFinal ? 'View Details' : 'Edit'}
          </Button>
          
          {submission?.submitted_at && (
            <span className="text-xs text-muted-foreground">
              {new Date(submission.submitted_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}