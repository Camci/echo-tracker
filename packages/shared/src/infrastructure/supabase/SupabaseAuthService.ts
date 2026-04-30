import { AuthCredentials, AuthService, ProfileInput } from '../../services/auth/AuthService';

import { supabase } from './client';
import { mapProfile } from './mappers';

export class SupabaseAuthService implements AuthService {
  async getCurrentProfile() {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;

    if (!user) {
      return null;
    }

    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (error) {
      throw error;
    }

    return mapProfile(data);
  }

  async signIn(credentials: AuthCredentials) {
    const { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) {
      throw error;
    }

    const profile = await this.getCurrentProfile();
    if (!profile) {
      throw new Error('Profile not found');
    }

    return profile;
  }

  async signUp(credentials: AuthCredentials & ProfileInput) {
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        emailRedirectTo: typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback`
          : 'echo-tracker://auth/callback',
        data: {
          display_name: credentials.displayName,
          tiktok_handle: credentials.tiktokHandle,
          timezone: credentials.timezone,
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!data.user) {
      throw new Error('Unable to create account');
    }

    if (!data.session) {
      return null;
    }

    return this.getCurrentProfile();
  }

  async updateProfile(input: ProfileInput) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({
        display_name: input.displayName,
        tiktok_handle: input.tiktokHandle,
        timezone: input.timezone,
      })
      .eq('id', userData.user.id)
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return mapProfile(data);
  }

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  }
}
