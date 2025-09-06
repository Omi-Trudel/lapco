import { toast } from '@/hooks/use-toast';

export interface ErrorHandlingOptions {
  showToast?: boolean;
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
  logError?: boolean;
}

/**
 * Centralized error handling utility
 */
export class ErrorHandler {
  /**
   * Handle and format errors consistently across the application
   */
  static handle(
    error: unknown,
    options: ErrorHandlingOptions = {}
  ): Error {
    const {
      showToast = true,
      title = "Ein Fehler ist aufgetreten",
      description,
      variant = "destructive",
      logError = true
    } = options;

    let formattedError: Error;

    if (error instanceof Error) {
      formattedError = error;
    } else if (typeof error === 'string') {
      formattedError = new Error(error);
    } else {
      formattedError = new Error('Ein unbekannter Fehler ist aufgetreten');
    }

    if (logError) {
      console.error('[ErrorHandler]', formattedError);
    }

    if (showToast) {
      toast({
        title,
        description: description || formattedError.message,
        variant
      });
    }

    return formattedError;
  }

  /**
   * Handle async operations with automatic error handling
   */
  static async withErrorHandling<T>(
    operation: () => Promise<T>,
    options: ErrorHandlingOptions = {}
  ): Promise<T | null> {
    try {
      return await operation();
    } catch (error) {
      this.handle(error, options);
      return null;
    }
  }

  /**
   * Create a consistent error message for specific operations
   */
  static getOperationErrorMessage(
    operation: string,
    entity: string
  ): { title: string; description: string } {
    const operationMap: Record<string, string> = {
      create: 'erstellen',
      update: 'aktualisieren',
      delete: 'löschen',
      load: 'laden',
      save: 'speichern'
    };

    const germanOperation = operationMap[operation] || operation;
    
    return {
      title: `Fehler beim ${germanOperation}`,
      description: `Das ${entity} konnte nicht ${germanOperation} werden.`
    };
  }

  /**
   * Handle Supabase specific errors
   */
  static handleSupabaseError(error: any): Error {
    let message = error?.message || 'Datenbankfehler';
    
    // Common Supabase error patterns
    if (error?.code === 'PGRST116') {
      message = 'Datensatz nicht gefunden';
    } else if (error?.code === '23505') {
      message = 'Dieser Eintrag existiert bereits';
    } else if (error?.code === '23503') {
      message = 'Referenzfehler: Abhängige Daten existieren';
    } else if (error?.message?.includes('JWT')) {
      message = 'Anmeldung erforderlich';
    } else if (error?.message?.includes('permission')) {
      message = 'Keine Berechtigung für diese Aktion';
    }

    return new Error(message);
  }
}