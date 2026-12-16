import { Platform } from 'react-native';
import { LaunchArguments } from 'react-native-launch-arguments';

export interface AppLaunchArgs {
  mockServerUrl?: string;
  sessionToken?: string;
  resetStorage?: boolean | string;
  disableAnimations?: boolean | string;
  disableAutofill?: boolean | string;
  featureFlags?: string;
  tenant?: string;
  apiTimeoutMs?: number | string;
}

const args = LaunchArguments.value<AppLaunchArgs>();

const asBool = (v: unknown): boolean => v === true || v === 'true';

const defaultServerUrl = Platform.select({
  // Host machine, as seen from the Android emulator.
  android: 'http://10.0.2.2:3001',
  default: 'http://localhost:3001',
});

export const env = {
  apiBaseUrl: args.mockServerUrl ?? defaultServerUrl,
  sessionToken: args.sessionToken,
  resetStorage: asBool(args.resetStorage),
  disableAnimations: asBool(args.disableAnimations),
  disableAutofill: asBool(args.disableAutofill),
  featureFlags: new Set(
    (args.featureFlags ?? '')
      .split(',')
      .map(f => f.trim())
      .filter(Boolean),
  ),
  apiTimeoutMs: Number(args.apiTimeoutMs ?? 8000),
  tenant: args.tenant ?? 'default',
  appVersion: '1.0.0',
} as const;

export type FeatureFlag = 'promoBanner';

export const isEnabled = (flag: FeatureFlag): boolean => env.featureFlags.has(flag);
