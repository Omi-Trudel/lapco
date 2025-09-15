import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, Edit3, Circle } from 'lucide-react';

interface WorkPackageTemplate {
  id: string;
  title: string;
  description: string;
  fee_model: "Aufwand" | "Festpreis" | "Cap";
  bucket_id: string;
  position: number;
  in_scope?: string[];
  out_of_scope?: string[];
}

interface ExternalSubmission {
  id: string;
  work_package_id: string;
  pricing_data: any;
  question_answers: any;
  status: string;
  submitted_at?: string;
}

interface Props {
  workPackage: WorkPackageTemplate;
  submission?: ExternalSubmission;
  onEdit: (workPackage: WorkPackageTemplate) => void;
}

export function ExternalWorkPackageCard({ workPackage, submission, onEdit }: Props) {
  const status = submission?.status || 'open';
  const isOpen = status === 'open';
  const isDraft = status === 'draft';
  const isFinal = status === 'final';

  const getStatusBadge = () => {
    if (isFinal) {
      return (
        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
          <CheckCircle className="w-3 h-3 mr-1" />
          Final
        </Badge>
      );
    }
    if (isDraft) {
      return (
        <Badge variant="outline" className="border-yellow-500 text-yellow-700">
          <Clock className="w-3 h-3 mr-1" />
          Draft
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="bg-gray-100 text-gray-700">
        <Circle className="w-3 h-3 mr-1" />
        Open
      </Badge>
    );
  };

  const getPricingTypeBadge = () => {
    const typeMap = {
      'Aufwand': 'Hourly Rates',
      'Festpreis': 'Fixed Price',
      'Cap': 'Capped Amount'
    };
    
    return (
      <Badge variant="secondary" className="text-xs">
        {typeMap[workPackage.fee_model] || workPackage.fee_model}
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
              {getStatusBadge()}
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