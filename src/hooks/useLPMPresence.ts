import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const sb: any = supabase;

export interface PresenceUser {
  userId: string;
  displayName: string;
}

/**
 * Tracks which users are currently viewing the LPM board
 * using Supabase Realtime Presence.
 */
export function useLPMPresence(
  mandateId: string | undefined,
  userId: string | undefined,
  displayName: string
) {
  const [presenceUsers, setPresenceUsers] = useState<PresenceUser[]>([]);

  useEffect(() => {
    if (!mandateId || !userId) return;

    const channelName = `lpm-presence:${mandateId}`;
    const channel = sb.channel(channelName, {
      config: { presence: { key: userId } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users: PresenceUser[] = [];
        const seen = new Set<string>();

        Object.values(state).forEach((presences: any[]) => {
          presences.forEach((p: any) => {
            if (!seen.has(p.userId)) {
              seen.add(p.userId);
              users.push({ userId: p.userId, displayName: p.displayName });
            }
          });
        });

        setPresenceUsers(users);
      })
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            userId,
            displayName,
            joinedAt: new Date().toISOString(),
          });
        }
      });

    return () => {
      sb.removeChannel(channel);
    };
  }, [mandateId, userId, displayName]);

  return { presenceUsers };
}
