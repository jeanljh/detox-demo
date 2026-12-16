jest.mock('../config', () => ({
  E2EConfig: { appServerUrl: 'http://localhost:3001', tenant: 'worker-7' },
}));

import { LaunchArgs } from '../device/LaunchArgs';

describe('LaunchArgs', () => {
  it('starts with server, tenant and animations off', () => {
    expect(LaunchArgs.defaults().build()).toEqual({
      mockServerUrl: 'http://localhost:3001',
      tenant: 'worker-7',
      disableAnimations: 'true',
      disableAutofill: 'true',
    });
  });

  it('composes session, flags and storage options', () => {
    expect(LaunchArgs.defaults().session('tok_1').flags('promoBanner').resetStorage().build()).toMatchObject({
      sessionToken: 'tok_1',
      featureFlags: 'promoBanner',
      resetStorage: 'true',
    });
  });

  it('returns a copy, not internal state', () => {
    const builder = LaunchArgs.defaults();
    builder.build().tenant = 'mutated';
    expect(builder.build().tenant).toBe('worker-7');
  });

  it('passes ignored URLs to Detox as a list', () => {
    const args = LaunchArgs.defaults().ignoreUrls('.*/products.*', '.*/categories').build();
    expect(args.detoxURLBlacklistRegex).toEqual(['.*/products.*', '.*/categories']);
  });
});
