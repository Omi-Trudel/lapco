import { useState, useCallback } from 'react';
import { AuctionIntegrationService, RFPAuctionConfig } from '@/services/auctionIntegrationService';
import { useToast } from '@/hooks/use-toast';

export function useAuctionIntegration() {
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [participants, setParticipants] = useState([]);
  const { toast } = useToast();

  const createAuctionFromRFP = useCallback(async (config: RFPAuctionConfig) => {
    setCreating(true);
    try {
      const auctionId = await AuctionIntegrationService.createAuctionFromRFP(config);
      
      toast({
        title: 'Auktion erstellt',
        description: `Auktion "${config.title}" wurde erfolgreich erstellt.`,
      });

      return auctionId;
    } catch (error) {
      toast({
        title: 'Fehler',
        description: error instanceof Error ? error.message : 'Unbekannter Fehler',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setCreating(false);
    }
  }, [toast]);

  const loadParticipantsStatus = useCallback(async (auctionId: string) => {
    setLoading(true);
    try {
      const status = await AuctionIntegrationService.getAuctionParticipantsStatus(auctionId);
      setParticipants(status);
      return status;
    } catch (error) {
      toast({
        title: 'Fehler',
        description: 'Teilnehmer-Status konnte nicht geladen werden.',
        variant: 'destructive',
      });
      return [];
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const trackActivity = useCallback(async (
    auctionId: string,
    anbieterId: string,
    activityType: 'joined_lobby' | 'connection_test' | 'ready_signal' | 'left_lobby',
    activityData: any = {}
  ) => {
    try {
      await AuctionIntegrationService.trackLobbyActivity(auctionId, anbieterId, activityType, activityData);
      
      // Refresh participants status after tracking activity
      await loadParticipantsStatus(auctionId);
    } catch (error) {
      console.error('Failed to track activity:', error);
    }
  }, [loadParticipantsStatus]);

  const sendInvitations = useCallback(async (auctionId: string) => {
    setLoading(true);
    try {
      await AuctionIntegrationService.sendAuctionInvitations(auctionId);
      
      toast({
        title: 'Einladungen versendet',
        description: 'Alle Auktions-Einladungen wurden erfolgreich versendet.',
      });
    } catch (error) {
      toast({
        title: 'Fehler beim Versenden',
        description: error instanceof Error ? error.message : 'Einladungen konnten nicht versendet werden.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  return {
    creating,
    loading,
    participants,
    createAuctionFromRFP,
    loadParticipantsStatus,
    trackActivity,
    sendInvitations,
  };
}