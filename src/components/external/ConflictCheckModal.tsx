import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Shield, CheckCircle } from 'lucide-react';

interface ConflictCheckModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (conflictData: ConflictCheckData) => void;
  invitation: any;
}

export interface ConflictCheckData {
  hasConflict: boolean;
  conflictDetails?: string;
  checkedEntities: string[];
  checkedBy: string;
  checkedAt: string;
}

export function ConflictCheckModal({ 
  open, 
  onClose, 
  onConfirm, 
  invitation 
}: ConflictCheckModalProps) {
  const [hasConflict, setHasConflict] = useState(false);
  const [conflictDetails, setConflictDetails] = useState('');
  const [checkedEntities, setCheckedEntities] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common entities to check for conflicts
  const standardEntities = [
    'Client/Mandant',
    'Counterparty/Gegenpartei',
    'Target Company/Zielunternehmen',
    'Shareholders/Gesellschafter',
    'Board Members/Geschäftsführung',
    'Advisors/Berater',
    'Financial Institutions/Finanzinstitute'
  ];

  const handleEntityCheck = (entity: string, checked: boolean) => {
    if (checked) {
      setCheckedEntities(prev => [...prev, entity]);
    } else {
      setCheckedEntities(prev => prev.filter(e => e !== entity));
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const conflictData: ConflictCheckData = {
      hasConflict,
      conflictDetails: hasConflict ? conflictDetails : undefined,
      checkedEntities,
      checkedBy: 'External User', // This could be enhanced with actual user info
      checkedAt: new Date().toISOString()
    };

    try {
      await onConfirm(conflictData);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = checkedEntities.length >= 3 && (!hasConflict || conflictDetails.trim().length > 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2 text-blue-600" />
            Conflict Check Required
          </DialogTitle>
          <DialogDescription>
            Please complete the conflict check before accessing this RFP: "{invitation?.invitation_title}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Instructions */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              As per professional standards, you must check for potential conflicts of interest 
              before accepting this engagement. Please review all relevant entities and relationships.
            </AlertDescription>
          </Alert>

          {/* Entity Checklist */}
          <div className="space-y-4">
            <Label className="text-base font-medium">
              PLease check the respective box based on the outcome of your conflict check:
            </Label>
            {standardEntities.map((entity) => (
              <React.Fragment key={entity}>
                <Checkbox
                  id={entity}
                  checked={checkedEntities.includes(entity)}
                  onCheckedChange={(checked) => handleEntityCheck(entity, !!checked)}
                />
                <Label htmlFor={entity} className="text-sm font-normal">
                  {entity}
                </Label>
              </React.Fragment>
            ))}
          </div>

          {/* Conflict Declaration */}
          <React.Fragment>
            <Checkbox
              id="conflict-check"
              checked={hasConflict}
              onCheckedChange={(checked) => setHasConflict(!!checked)}
            />
            <Label htmlFor="conflict-check" className="text-base font-medium">
              We have identified a potential conflict of interest and am unable to attend
            </Label>
          </React.Fragment>

            {hasConflict && (
              <React.Fragment>
                <Label htmlFor="conflict-details">
                  Please describe the conflict in detail:
                </Label>
                <Textarea
                  id="conflict-details"
                  placeholder="Describe the nature of the conflict, entities involved, and any relevant circumstances..."
                  value={conflictDetails}
                  onChange={(e) => setConflictDetails(e.target.value)}
                  rows={4}
                />
              </React.Fragment>
            )}

          {/* No Conflict Confirmation */}
          {!hasConflict && checkedEntities.length >= 3 && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <AlertDescription>
                <p className="text-sm font-medium text-green-800">No Conflicts Identified</p>
                <p className="text-sm text-green-700">
                  Based on your review, no conflicts of interest have been identified.
                </p>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting ? 'Processing...' : hasConflict ? 'Report Conflict' : 'Confirm No Conflict'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}