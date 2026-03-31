import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useLPMActivation } from '@/hooks/useLPMActivation';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Rocket, ArrowRight, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface LPMActivationButtonProps {
  mandateId: string;
  mandateStatus: string;
  isOwner: boolean;
}

export function LPMActivationButton({ mandateId, mandateStatus, isOwner }: LPMActivationButtonProps) {
  const { t } = useTranslation('lpm');
  const navigate = useNavigate();
  const { projectSettings, isLoading, isActivating, loadProjectSettings, activateProject } = useLPMActivation(mandateId);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    loadProjectSettings();
  }, [mandateId]);

  // Don't render if not instructed or not owner
  if (mandateStatus !== 'instructed' || !isOwner) return null;
  if (isLoading) return null;

  // Already active — show link to project
  if (projectSettings?.is_active) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => navigate(`/mandates/${mandateId}/project`)}
        className="gap-2"
      >
        <ArrowRight className="h-4 w-4" />
        {t('goToProject')}
      </Button>
    );
  }

  return (
    <>
      <Button
        onClick={() => setShowConfirm(true)}
        disabled={isActivating}
        className="gap-2"
        size="sm"
      >
        {isActivating ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Rocket className="h-4 w-4" />
        )}
        {isActivating ? t('activating') : t('startProject')}
      </Button>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('startProjectConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('startProjectConfirm')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common:cancel', 'Abbrechen')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowConfirm(false);
                activateProject();
              }}
            >
              {t('startProject')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
