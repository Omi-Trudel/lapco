import { supabase } from '@/integrations/supabase/client';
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
  /**
   * Sign in with email and password
   */
  static async signIn(credentials: AuthCredentials): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword(credentials);

      if (error) {
        let friendlyMessage = error.message;
        if (error.message.includes('Invalid login credentials')) {
          friendlyMessage = 'Ungültige Anmeldedaten. Bitte prüfen Sie E-Mail und Passwort.';
        }
        throw new Error(friendlyMessage);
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
      const redirectUrl = `${window.location.origin}/`;
      
      const { data, error } = await supabase.auth.signUp({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: signUpData.name ? { name: signUpData.name } : undefined
        }
      });

      if (error) {
        let friendlyMessage = error.message;
        if (error.message.includes('already been registered')) {
          friendlyMessage = 'Diese E-Mail ist bereits registriert. Bitte melden Sie sich an.';
        }
        throw new Error(friendlyMessage);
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
      const redirectUrl = `${window.location.origin}/external/auth?token=${token}`;
      
      const { data, error } = await supabase.auth.signUp({
        email: signUpData.email,
        password: signUpData.password,
        options: {
          emailRedirectTo: redirectUrl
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
    const { error: profileError } = await supabase
      .from('external_users')
      .insert({
        user_id: userId,
        email: profileData.email,
        name: profileData.name,
      });

    if (profileError) throw profileError;

    // Get the created external user
    const { data: extUser, error: getUserError } = await supabase
      .from('external_users')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (getUserError || !extUser) throw getUserError || new Error('Failed to create external user');

    // Link to provider
    const { error: linkError } = await supabase
      .from('external_user_anbieter')
      .insert({
        external_user_id: extUser.id,
        anbieter_id: profileData.providerId,
      });

    if (linkError) throw linkError;
  }

  /**
   * Sign out current user
   */
  static async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw ErrorHandler.handle(error);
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