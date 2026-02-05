import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  checkedBy: string;
  checkedAt: string;
}

export function ConflictCheckModal({ 
  open, 
  onClose, 
  onConfirm, 
  invitation 
}: ConflictCheckModalProps) {
  const { t } = useTranslation(['external', 'common']);
  const [conflictsCleared, setConflictsCleared] = useState(false);
  const [unableToClearConflicts, setUnableToClearConflicts] = useState(false);
  const [hasConflictIdentified, setHasConflictIdentified] = useState(false);
  const [conflictDetails, setConflictDetails] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);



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
                   (!hasConflictIdentified || conflictDetails.trim().length > 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2 text-blue-600" />
            {t('conflictCheck.modal.title')}
          </DialogTitle>
          <DialogDescription>
            {t('conflictCheck.modal.description', { title: invitation?.invitation_title })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Instructions */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {t('conflictCheck.modal.instructions')}
            </AlertDescription>
          </Alert>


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
                {t('conflictCheck.modal.clearedLabel')}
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
                {t('conflictCheck.modal.unableLabel')}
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
                {t('conflictCheck.modal.identifiedLabel')}
              </Label>
            </div>
          </div>

          {/* Conflict Details Textarea */}
          {hasConflictIdentified && (
            <div className="space-y-2">
              <Label htmlFor="conflict-details">
                {t('conflictCheck.modal.detailsLabel')}
              </Label>
              <Textarea
                id="conflict-details"
                placeholder={t('conflictCheck.modal.detailsPlaceholder')}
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
                <p className="text-sm font-medium text-green-800">{t('conflictCheck.modal.clearedSuccess')}</p>
                <p className="text-sm text-green-700">
                  {t('conflictCheck.modal.clearedSuccessDesc')}
                </p>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t('conflictCheck.modal.cancel')}
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting ? t('conflictCheck.modal.processing') : t('conflictCheck.modal.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}