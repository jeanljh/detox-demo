import { E2EConfig } from '../config';

export type FeatureFlag = 'promoBanner';

export class LaunchArgs {
  private args: Record<string, string> = {
    mockServerUrl: E2EConfig.appServerUrl,
    tenant: E2EConfig.tenant,
    disableAnimations: 'true',
  };

  static defaults(): LaunchArgs {
    return new LaunchArgs();
  }

  session(token: string): this {
    this.args.sessionToken = token;
    return this;
  }

  resetStorage(): this {
    this.args.resetStorage = 'true';
    return this;
  }

  flags(...flags: FeatureFlag[]): this {
    this.args.featureFlags = flags.join(',');
    return this;
  }

  // Passed at launch because device.setURLBlacklist is lost on relaunch.
  ignoreUrls(...patterns: string[]): this {
    // Detox expects: \("regex1","regex2"\)
    const list = patterns.map(p => `"${p}"`).join(',');
    this.args.detoxURLBlacklistRegex = ` \\(${list}\\)`;
    return this;
  }

  build(): Record<string, string> {
    return { ...this.args };
  }
}
