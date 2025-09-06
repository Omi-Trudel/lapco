import { useState, useEffect, useMemo } from 'react';
import { MandateService, type Mandate, type CreateMandateData } from '@/services/mandateService';
import { useAuth } from './useAuth';
import { toast } from '@/hooks/use-toast';

export interface UseMandatesReturn {
  mandates: Mandate[];
  activeMandates: Mandate[];
  archivedMandates: Mandate[];
  loading: boolean;
  error: Error | null;
  createMandate: (mandateData: CreateMandateData) => Promise<Mandate>;
  updateMandate: (id: string, data: Partial<Mandate>) => Promise<Mandate>;
  deleteMandate: (id: string) => Promise<void>;
  archiveMandate: (id: string) => Promise<void>;
  unarchiveMandate: (id: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export function useMandates(): UseMandatesReturn {
  const { user } = useAuth();
  const [mandates, setMandates] = useState<Mandate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadMandates = async () => {
    if (!user) {
      setMandates([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const data = await MandateService.getMandatesForUser(user.id);
      setMandates(data);
    } catch (err) {
      const error = err as Error;
      setError(error);
      toast({
        title: "Laden fehlgeschlagen",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMandates();
  }, [user?.id]);

  const createMandate = async (mandateData: CreateMandateData): Promise<Mandate> => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const newMandate = await MandateService.createMandate(mandateData, user);
      await loadMandates(); // Refresh the list
      
      toast({
        title: "Mandat erstellt",
        description: `${newMandate.title} wurde angelegt.`
      });
      
      return newMandate;
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Fehler beim Erstellen",
        description: error.message,
        variant: "destructive"
      });
      throw error;
    }
  };

  const updateMandate = async (id: string, data: Partial<Mandate>): Promise<Mandate> => {
    try {
      const updatedMandate = await MandateService.updateMandate(id, data);
      await loadMandates(); // Refresh the list
      
      toast({
        title: "Mandat aktualisiert",
        description: "Die Änderungen wurden gespeichert."
      });
      
      return updatedMandate;
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Fehler beim Aktualisieren",
        description: error.message,
        variant: "destructive"
      });
      throw error;
    }
  };

  const deleteMandate = async (id: string): Promise<void> => {
    try {
      await MandateService.deleteMandate(id);
      await loadMandates(); // Refresh the list
      
      toast({
        title: "Mandat gelöscht",
        description: "Das Mandat wurde erfolgreich gelöscht."
      });
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Fehler beim Löschen",
        description: error.message,
        variant: "destructive"
      });
      throw error;
    }
  };

  const archiveMandate = async (id: string): Promise<void> => {
    try {
      await MandateService.toggleMandateStatus(id, 'archived');
      await loadMandates(); // Refresh the list
      
      toast({
        title: "Mandat archiviert",
        description: "Das Mandat wurde archiviert."
      });
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Fehler beim Archivieren",
        description: error.message,
        variant: "destructive"
      });
      throw error;
    }
  };

  const unarchiveMandate = async (id: string): Promise<void> => {
    try {
      await MandateService.toggleMandateStatus(id, 'active');
      await loadMandates(); // Refresh the list
      
      toast({
        title: "Mandat wiederhergestellt",
        description: "Das Mandat ist wieder aktiv."
      });
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Fehler beim Wiederherstellen",
        description: error.message,
        variant: "destructive"
      });
      throw error;
    }
  };

  // Memoized computed values
  const activeMandates = useMemo(
    () => mandates.filter(m => m.status === "active"),
    [mandates]
  );

  const archivedMandates = useMemo(
    () => mandates.filter(m => m.status === "archived"),
    [mandates]
  );

  return {
    mandates,
    activeMandates,
    archivedMandates,
    loading,
    error,
    createMandate,
    updateMandate,
    deleteMandate,
    archiveMandate,
    unarchiveMandate,
    refetch: loadMandates
  };
}