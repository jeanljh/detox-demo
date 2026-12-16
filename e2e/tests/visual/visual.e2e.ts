import { TestIDs } from '../../../shared/testIDs';
import { TabBar } from '../../framework/components/TabBar';
import { App } from '../../framework/device/App';
import { feature } from '../../framework/reporting/allure';
import { LoginScreen, SettingsScreen } from '../../framework/screens';
import { expectToMatchBaseline } from '../../framework/visual/visual';

describe('Visual', () => {
  beforeEach(() => feature('Visual'));

  it('login screen matches its baseline @visual', async () => {
    await App.start();
    await LoginScreen.waitForDisplayed();
    await expectToMatchBaseline('login', { elementId: TestIDs.login.screen });
  });

  it('settings screen in dark mode matches its baseline @visual', async () => {
    await App.startSignedIn();
    await TabBar.open('settings');
    await SettingsScreen.toggleDarkMode();
    await SettingsScreen.expectDarkMode(true);
    await expectToMatchBaseline('settings-dark', { elementId: TestIDs.settings.screen });
  });
});
