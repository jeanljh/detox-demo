import { App } from '../device/App';
import type { TestUser } from '../data/builders';
import { step } from '../reporting/allure';
import { CatalogScreen, LoginScreen } from '../screens';

export const AuthFlow = {
  async signInThroughUI(user: Pick<TestUser, 'email' | 'password'>): Promise<void> {
    await step(`Sign in through the UI as ${user.email}`, async () => {
      await App.start();
      await LoginScreen.waitForDisplayed();
      await LoginScreen.signIn(user.email, user.password);
      await CatalogScreen.waitForDisplayed();
    });
  },
};
