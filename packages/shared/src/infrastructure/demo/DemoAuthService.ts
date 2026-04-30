import { AuthCredentials, AuthService, ProfileInput } from '../../services/auth/AuthService';

import { demoProfile } from './demoData';

export class DemoAuthService implements AuthService {
  private profile = demoProfile;

  async getCurrentProfile() {
    return this.profile;
  }

  async signIn(credentials: AuthCredentials) {
    this.profile = { ...this.profile, email: credentials.email };
    return this.profile;
  }

  async signUp(credentials: AuthCredentials & ProfileInput) {
    this.profile = {
      id: this.profile.id,
      email: credentials.email,
      displayName: credentials.displayName,
      tiktokHandle: credentials.tiktokHandle,
      timezone: credentials.timezone ?? 'UTC',
    };
    return this.profile;
  }

  async updateProfile(input: ProfileInput) {
    this.profile = {
      ...this.profile,
      ...input,
    };
    return this.profile;
  }

  async signOut() {
    return undefined;
  }
}
