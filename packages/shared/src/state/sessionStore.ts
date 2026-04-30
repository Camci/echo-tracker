import { create } from 'zustand';

import { Profile } from '../domain/types';

type SessionState = {
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}));
