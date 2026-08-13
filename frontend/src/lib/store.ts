import { create } from 'zustand';
import type { Bootstrap, Profile } from './types';
import { api } from './api';

interface AppState {
  boot: Bootstrap | null;
  profile: Profile | null;
  loading: boolean;
  onboarded: boolean;
  load: () => Promise<void>;
  setProfile: (p: Profile) => void;
  refreshBoot: () => Promise<void>;
}

export const useApp = create<AppState>((set, get) => ({
  boot: null,
  profile: null,
  loading: true,
  onboarded: false,
  load: async () => {
    try {
      const boot = await api.get<Bootstrap>('/bootstrap');
      set({ boot, profile: boot.profile, onboarded: boot.onboarded, loading: false });
    } catch (e) {
      console.error('加载失败', e);
      set({ loading: false });
    }
  },
  setProfile: (p) => set({ profile: p, onboarded: p.onboarded }),
  refreshBoot: async () => {
    const boot = await api.get<Bootstrap>('/bootstrap');
    set({ boot, profile: boot.profile, onboarded: boot.onboarded });
  },
}));
