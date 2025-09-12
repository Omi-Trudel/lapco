import { supabase } from '@/integrations/supabase/client';
import { SupabaseService } from './supabaseService';
import { ErrorHandler } from '@/utils/errorHandler';

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SignUpData extends AuthCredentials {
  name?: string;
  providerId?: string;
}

export interface AuthResponse {
  success: boolean;
  error?: string;
  user?: any;
}

/**
 * Centralized authentication service
 */
export class AuthService {
  private static isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private static isStrongPassword(pw: string) {
    // Min 8 chars, at least 1 letter and 1 number
    return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pw);
  }

  /**
   * Sign in with email and password
   */
  static async signIn(credentials: AuthCredentials): Promise<AuthResponse> {
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : undefined;

    // Basic validation
    if (!this.isValidEmail(credentials.email)) {
      return { success: false, error: 'Bitte geben Sie eine gültige E-Mail ein.' };
    }
    if (!credentials.password) {
      return { success: false, error: 'Passwort darf nicht leer sein.' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword(credentials);

      if (error) {
        let friendlyMessage = error.message;
        if (error.message.includes('Invalid login credentials')) {
          friendlyMessage = 'Ungültige Anmeldedaten. Bitte prüfen Sie E-Mail und Passwort.';
        }
        // Record failed attempt (no auth required due to RLS policy)
        await SupabaseService.insert('login_attempts', {
          email: credentials.email,
          success: false,
          failure_reason: friendlyMessage,
          user_agent: userAgent,
        });
        throw new Error(friendlyMessage);
      }

      // Record success attempt
      await SupabaseService.insert('login_attempts', {
        email: credentials.email,
        success: true,
        user_agent: userAgent,
      });

      // Update profile last login info
      if (data.user) {
        await SupabaseService.update('profiles', data.user.id, { 
          last_login_at: new Date().toISOString() 
        });
      }

      return { success: true, user: data.user };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, { showToast: false });
      return { success: false, error: handledError.message };
    }
  }

  /**
   * Sign up with email and password
   */
  static async signUp(signUpData: SignUpData): Promise<AuthResponse> {
    try {
      // Validate inputs
      if (!this.isValidEmail(signUpData.email)) {
        return { success: false, error: 'Bitte geben Sie eine gültige E-Mail ein.' };
      }
      if (!this.isStrongPassword(signUpData.password)) {
        return { success: false, error: 'Passwort: min. 8 Zeichen, mind. 1 Buchstabe und 1 Zahl.' };
      }

      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            ...(signUpData.name ? { full_name: signUpData.name } : {}),
          },
        }
      });

      if (error) {
        let friendlyMessage = error.message;
        if (error.message.includes('already been registered')) {
          friendlyMessage = 'Diese E-Mail ist bereits registriert. Bitte melden Sie sich an.';
        }
        throw new Error(friendlyMessage);
      }

      // Ensure profile with user_type
      if (data.user) {
        await this.ensureProfile(data.user.id, 'inhouse', signUpData.name);
      }

      return { success: true, user: data.user };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, { showToast: false });
      return { success: false, error: handledError.message };
    }
  }

  /**
   * Sign up for external users with provider association
   */
  static async signUpExternal(signUpData: SignUpData, token: string): Promise<AuthResponse> {
    try {
      if (!this.isValidEmail(signUpData.email)) {
        return { success: false, error: 'Bitte geben Sie eine gültige E-Mail ein.' };
      }
      if (!this.isStrongPassword(signUpData.password)) {
        return { success: false, error: 'Passwort: min. 8 Zeichen, mind. 1 Buchstabe und 1 Zahl.' };
      }

      const redirectUrl = `${window.location.origin}/external/auth?token=${token}`;
      
      const { data, error } = await supabase.auth.signUp({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            ...(signUpData.name ? { full_name: signUpData.name } : {}),
          },
        }
      });

      if (error) throw error;

      // Create external user profile if registration successful
      if (data.user && signUpData.name && signUpData.providerId) {
        await this.createExternalUserProfile(data.user.id, {
          email: signUpData.email,
          name: signUpData.name,
          providerId: signUpData.providerId
        });
      }

      // Ensure profile with user_type 'external'
      if (data.user) {
        await this.ensureProfile(data.user.id, 'external', signUpData.name);
      }

      return { success: true, user: data.user };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, { showToast: false });
      return { success: false, error: handledError.message };
    }
  }

  /**
   * Create external user profile and link to provider
   */
  private static async createExternalUserProfile(
    userId: string, 
    profileData: { email: string; name: string; providerId: string }
  ): Promise<void> {
    // Create external user profile
    const { error: profileError } = await SupabaseService.insert('external_users', {
      user_id: userId,
      email: profileData.email,
      name: profileData.name,
    });

    if (profileError) throw profileError;

    // Get the created external user
    const { data: extUser, error: getUserError } = await SupabaseService.query<{ id: string }>('external_users', {
      select: 'id',
      filters: { user_id: userId }
    });

    if (getUserError || !extUser?.[0]) throw getUserError || new Error('Failed to create external user');

    // Link to provider
    const { error: linkError } = await SupabaseService.insert('external_user_anbieter', {
      external_user_id: extUser[0].id,
      anbieter_id: profileData.providerId,
    });

    if (linkError) throw linkError;
  }

  // Ensure profile exists and set user_type
  private static async ensureProfile(
    userId: string,
    userType: 'inhouse' | 'external' | 'provider',
    displayName?: string
  ) {
    try {
      const { data: existing } = await SupabaseService.query<{ id: string; user_id: string }>('profiles', {
        select: 'id, user_id',
        filters: { user_id: userId }
      });

      if (existing?.[0]) {
        await SupabaseService.update('profiles', existing[0].id, { 
          user_type: userType, 
          ...(displayName ? { display_name: displayName } : {}) 
        });
      } else {
        await SupabaseService.insert('profiles', { 
          user_id: userId, 
          user_type: userType, 
          display_name: displayName 
        });
      }
    } catch {
      // Non-fatal: profile will be created/updated later when the user logs in
    }
  }

  /**
   * Verify reset code and set a new password (Edge Function)
   */
  static async resetPasswordWithCode(email: string, code: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    if (!this.isValidEmail(email)) {
      return { success: false, error: 'Bitte geben Sie eine gültige E-Mail ein.' };
    }
    if (!/^\d{6}$/.test(code)) {
      return { success: false, error: 'Bitte geben Sie den 6-stelligen Code ein.' };
    }
    if (!this.isStrongPassword(newPassword)) {
      return { success: false, error: 'Passwort: min. 8 Zeichen, mind. 1 Buchstabe und 1 Zahl.' };
    }
    try {
      const { data, error } = await supabase.functions.invoke('password-reset-verify', {
        body: { email, code, newPassword },
      });
      if (error) throw error;
      return { success: data?.success ?? false };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, { showToast: false });
      return { success: false, error: handledError.message };
    }
  }
  /**
   * Request password reset code via email (Edge Function)
   */
  static async requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    if (!this.isValidEmail(email)) {
      return { success: false, error: 'Bitte geben Sie eine gültige E-Mail ein.' };
    }
    try {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : undefined;
      const { data, error } = await supabase.functions.invoke('password-reset', {
        body: { email, baseUrl },
      });
      if (error) throw error;
      return { success: data?.success ?? true };
    } catch (error) {
      const handledError = ErrorHandler.handle(error, { showToast: false });
      return { success: false, error: handledError.message };
    }
  }

  /**
   * Get current session
   */
  static async getCurrentSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) throw error;
      return session;
    } catch (error) {
      throw ErrorHandler.handle(error);
    }
  }

  /**
   * Check if user is authenticated
   */
  static async isAuthenticated(): Promise<boolean> {
    try {
      const session = await this.getCurrentSession();
      return !!session;
    } catch {
      return false;
    }
  }
}
