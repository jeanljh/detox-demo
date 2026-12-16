import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from './storage';

interface SettingsState {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    set => ({
      darkMode: false,
      setDarkMode: darkMode => set({ darkMode }),
    }),
    { name: 'shoplite.settings', storage: persistStorage, skipHydration: true },
  ),
);
