import { TestIDs } from '../../../shared/testIDs';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.settings;

class SettingsScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Settings screen';

  async signOut(): Promise<void> {
    await step('Sign out', () => this.tap(ids.logout));
  }

  async toggleDarkMode(): Promise<void> {
    await step('Toggle dark mode', () => this.tap(ids.darkMode));
  }

  async expectSignedInAs(email: string): Promise<void> {
    await detoxExpect(this.el(ids.userEmail)).toHaveText(email);
  }

  async expectDarkMode(on: boolean): Promise<void> {
    await detoxExpect(this.el(ids.darkMode)).toHaveToggleValue(on);
  }
}

export const SettingsScreen = new SettingsScreenObject();
