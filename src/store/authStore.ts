import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../../shared/apiTypes';
import { setAuthToken } from '../api/client';
import { persistStorage } from './storage';

interface AuthState {
  token?: string;
  user?: User;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      token: undefined,
      user: undefined,
      signIn: (token, user) => {
        setAuthToken(token);
        set({ token, user });
      },
      signOut: () => {
        setAuthToken(undefined);
        set({ token: undefined, user: undefined });
      },
    }),
    {
      name: 'shoplite.auth',
      skipHydration: true,
      storage: persistStorage,
      partialize: s => ({ token: s.token, user: s.user }),
      onRehydrateStorage: () => state => setAuthToken(state?.token),
    },
  ),
);
