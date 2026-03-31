import { useTranslation } from 'react-i18next';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { PresenceUser } from '@/hooks/useLPMPresence';
import { Users } from 'lucide-react';

interface LPMPresenceAvatarsProps {
  users: PresenceUser[];
  maxVisible?: number;
}

export function LPMPresenceAvatars({ users, maxVisible = 5 }: LPMPresenceAvatarsProps) {
  const { t } = useTranslation('lpm');

  if (users.length === 0) return null;

  const visible = users.slice(0, maxVisible);
  const overflow = users.length - maxVisible;

  return (
    <div className="flex items-center gap-2">
      <Users className="h-4 w-4 text-muted-foreground" />
      <span className="text-xs text-muted-foreground">{t('presence.viewing')}</span>
      <div className="flex -space-x-2">
        {visible.map((user) => (
          <Tooltip key={user.userId}>
            <TooltipTrigger asChild>
              <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium border-2 border-background cursor-default">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            </TooltipTrigger>
            <TooltipContent>{user.displayName}</TooltipContent>
          </Tooltip>
        ))}
        {overflow > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="h-7 w-7 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-xs font-medium border-2 border-background cursor-default">
                +{overflow}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {t('presence.moreUsers', { count: overflow })}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
