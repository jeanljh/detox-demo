import {
  createNavigationContainerRef,
  getActionFromState,
  getStateFromPath,
  LinkingOptions,
} from '@react-navigation/native';
import { Linking } from 'react-native';
import { useAuthStore } from '../store/authStore';
import type { RootStackParamList } from './types';

export const PREFIX = 'shoplite://';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const config: LinkingOptions<RootStackParamList>['config'] = {
  // Keeps "back" inside the app for deep-linked screens.
  initialRouteName: 'Main',
  screens: {
    Main: {
      screens: {
        Catalog: 'catalog',
        Cart: 'cart',
        Orders: 'orders',
        Settings: 'settings',
      },
    },
    Product: 'product/:id',
    OrderDetail: 'orders/:id',
    Checkout: 'checkout',
  },
};

// Link opened while signed out, replayed after sign-in.
let pendingUrl: string | undefined;

const isSignedIn = () => !!useAuthStore.getState().token;

const intercept = (url: string | null | undefined): string | null => {
  if (url && !isSignedIn()) {
    pendingUrl = url;
    return null;
  }
  return url ?? null;
};

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [PREFIX],
  config,
  async getInitialURL() {
    return intercept(await Linking.getInitialURL());
  },
  subscribe(listener) {
    const sub = Linking.addEventListener('url', ({ url }) => {
      const allowed = intercept(url);
      if (allowed) {
        listener(allowed);
      }
    });
    return () => sub.remove();
  },
};

export function replayPendingDeepLink(): void {
  if (!pendingUrl || !navigationRef.isReady()) {
    return;
  }
  const path = pendingUrl.replace(PREFIX, '');
  pendingUrl = undefined;
  const state = getStateFromPath(path, config);
  const action = state && getActionFromState(state, config);
  if (action) {
    navigationRef.dispatch(action);
  }
}
