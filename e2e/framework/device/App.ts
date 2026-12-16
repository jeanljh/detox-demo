import { by, device, element } from 'detox';
import { mockServer } from '../api/MockServerClient';
import { SeedUsers } from '../data/builders';
import { step } from '../reporting/allure';
import { FeatureFlag, LaunchArgs } from './LaunchArgs';

export interface StartOptions {
  signedInAs?: string;
  flags?: FeatureFlag[];
  url?: string;
  args?: (a: LaunchArgs) => LaunchArgs;
}

export const App = {
  async start(options: StartOptions = {}): Promise<void> {
    await step(`Launch app${options.signedInAs ? ` as ${options.signedInAs}` : ''}`, async () => {
      let args = LaunchArgs.defaults().resetStorage();
      if (options.signedInAs) {
        args = args.session(await mockServer.createSession(options.signedInAs));
      }
      if (options.flags?.length) {
        args = args.flags(...options.flags);
      }
      if (options.args) {
        args = options.args(args);
      }
      await device.launchApp({
        newInstance: true,
        launchArgs: args.build(),
        url: options.url,
      });
    });
  },

  startSignedIn(options: Omit<StartOptions, 'signedInAs'> = {}): Promise<void> {
    return App.start({ ...options, signedInAs: SeedUsers.shopper.email });
  },

  async restart(): Promise<void> {
    await step('Restart app (keep storage)', async () => {
      await device.terminateApp();
      await device.launchApp({
        newInstance: true,
        launchArgs: LaunchArgs.defaults().build(),
      });
    });
  },

  async backgroundAndResume(): Promise<void> {
    await step('Send app to background and resume', async () => {
      await device.sendToHome();
      await device.launchApp({ newInstance: false });
    });
  },

  async openDeepLink(url: string): Promise<void> {
    await step(`Open deep link ${url}`, () => device.openURL({ url }));
  },

  async goBack(): Promise<void> {
    await step('Navigate back', async () => {
      if (device.getPlatform() === 'android') {
        await device.pressBack();
      } else {
        await element(by.label('Back')).atIndex(0).tap();
      }
    });
  },
};
