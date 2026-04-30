import { Profile } from '../../domain/types';

export type AuthCredentials = {
  email: string;
  password: string;
};

export type ProfileInput = {
  displayName: string;
  tiktokHandle?: string;
  timezone?: string;
};

export interface AuthService {
  getCurrentProfile(): Promise<Profile | null>;
  signIn(credentials: AuthCredentials): Promise<Profile>;
  signUp(credentials: AuthCredentials & ProfileInput): Promise<Profile | null>;
  updateProfile(input: ProfileInput): Promise<Profile>;
  signOut(): Promise<void>;
}
