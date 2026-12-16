import { api } from './api/endpoints';
import { setAuthToken } from './api/client';
import { env } from './config/env';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useSettingsStore } from './store/settingsStore';
import { clearPersistedState } from './store/storage';

// Order matters: wipe storage, hydrate, then restore the injected session.
export async function bootstrap(): Promise<void> {
  if (env.resetStorage) {
    await clearPersistedState();
  }
  await Promise.all([
    useAuthStore.persist.rehydrate(),
    useCartStore.persist.rehydrate(),
    useSettingsStore.persist.rehydrate(),
  ]);

  if (env.sessionToken) {
    setAuthToken(env.sessionToken);
    try {
      const user = await api.me();
      useAuthStore.getState().signIn(env.sessionToken, user);
    } catch {
      useAuthStore.getState().signOut();
    }
  }
}
