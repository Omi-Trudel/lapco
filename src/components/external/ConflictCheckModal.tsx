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
  conflictsCleared: boolean;
  unableToClearConflicts: boolean;
  hasConflictIdentified: boolean;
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
  const [conflictsCleared, setConflictsCleared] = useState(false);
  const [unableToClearConflicts, setUnableToClearConflicts] = useState(false);
  const [hasConflictIdentified, setHasConflictIdentified] = useState(false);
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

  const handleCheckboxChange = (type: 'cleared' | 'unable' | 'identified') => {
    // Reset all checkboxes first
    setConflictsCleared(false);
    setUnableToClearConflicts(false);
    setHasConflictIdentified(false);
    
    // Set the selected one
    if (type === 'cleared') setConflictsCleared(true);
    if (type === 'unable') setUnableToClearConflicts(true);
    if (type === 'identified') setHasConflictIdentified(true);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const conflictData: ConflictCheckData = {
      conflictsCleared,
      unableToClearConflicts,
      hasConflictIdentified,
      conflictDetails: hasConflictIdentified ? conflictDetails : undefined,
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

  const canSubmit = (conflictsCleared || unableToClearConflicts || hasConflictIdentified) && 
                   (!hasConflictIdentified || conflictDetails.trim().length > 0) &&
                   checkedEntities.length >= 3; // Require checking at least 3 entities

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
              Please confirm that you have checked for conflicts with the following entities:
            </Label>
            <div className="grid grid-cols-1 gap-3 p-4 bg-muted/50 rounded-lg">
              {standardEntities.map((entity) => (
                <div key={entity} className="flex items-center space-x-2">
                  <Checkbox
                    id={`entity-${entity}`}
                    checked={checkedEntities.includes(entity)}
                    onCheckedChange={(checked) => handleEntityCheck(entity, checked as boolean)}
                  />
                  <Label htmlFor={`entity-${entity}`} className="text-sm">
                    {entity}
                  </Label>
                </div>
              ))}
            </div>
            {checkedEntities.length > 0 && (
              <div className="text-sm text-muted-foreground">
                ✓ {checkedEntities.length} of {standardEntities.length} entities checked
              </div>
            )}
          </div>

          {/* Conflict Declaration */}
          <div className="space-y-3">
            {/* First checkbox: Conflicts Cleared */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="conflicts-cleared"
                checked={conflictsCleared}
                onCheckedChange={() => handleCheckboxChange('cleared')}
              />
              <Label htmlFor="conflicts-cleared" className="text-base font-medium">
                We have cleared Conflicts
              </Label>
            </div>

            {/* Second checkbox: Unable to Clear Conflicts */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="unable-to-clear"
                checked={unableToClearConflicts}
                onCheckedChange={() => handleCheckboxChange('unable')}
              />
              <Label htmlFor="unable-to-clear" className="text-base font-medium">
                We are unable to clear conflicts for this matter
              </Label>
            </div>

            {/* Third checkbox: Conflict Identified */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="conflict-identified"
                checked={hasConflictIdentified}
                onCheckedChange={() => handleCheckboxChange('identified')}
              />
              <Label htmlFor="conflict-identified" className="text-base font-medium">
                We have identified a potential conflict of interest and are unable to attend
              </Label>
            </div>
          </div>

          {/* Conflict Details Textarea */}
          {hasConflictIdentified && (
            <div className="space-y-2">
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
            </div>
          )}

          {/* Success Confirmation */}
          {conflictsCleared && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <AlertDescription>
                <p className="text-sm font-medium text-green-800">Conflicts Cleared</p>
                <p className="text-sm text-green-700">
                  You have confirmed that all conflicts have been cleared.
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
            {isSubmitting ? 'Processing...' : 'Submit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}