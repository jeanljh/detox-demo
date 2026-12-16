import { TabBar } from '../../framework/components/TabBar';
import { mockServer } from '../../framework/api/MockServerClient';
import { aUser, SeedUsers } from '../../framework/data/builders';
import { App } from '../../framework/device/App';
import { AuthFlow } from '../../framework/flows/AuthFlow';
import { feature } from '../../framework/reporting/allure';
import { CartScreen, CatalogScreen, LoginScreen, SettingsScreen } from '../../framework/screens';

describe('Authentication', () => {
  beforeEach(() => feature('Authentication'));

  it('signs in with valid credentials and lands on the catalog @smoke', async () => {
    await AuthFlow.signInThroughUI(SeedUsers.shopper);
    await TabBar.open('settings');
    await SettingsScreen.expectSignedInAs(SeedUsers.shopper.email);
  });

  it('signs in a freshly created user @regression', async () => {
    const user = aUser();
    await mockServer.createUser(user);
    await AuthFlow.signInThroughUI(user);
  });

  describe('client-side validation', () => {
    beforeEach(async () => {
      await App.start();
      await LoginScreen.waitForDisplayed();
    });

    it.each([
      ['both fields empty', '', '', 'Enter a valid email address', 'Password must be at least 6 characters'],
      ['malformed email', 'not-an-email', 'Passw0rd!', 'Enter a valid email address', undefined],
      ['short password', 'shopper@shoplite.test', '123', undefined, 'Password must be at least 6 characters'],
    ])('shows errors for %s @regression', async (_case, email, password, emailError, passwordError) => {
      await LoginScreen.signIn(email, password);
      await LoginScreen.expectFieldErrors({ email: emailError, password: passwordError });
      expect(await mockServer.requests('POST /auth/login')).toHaveLength(0);
    });
  });

  describe('server-side rejection', () => {
    beforeEach(async () => {
      await App.start();
      await LoginScreen.waitForDisplayed();
    });

    it.each([
      ['wrong password', SeedUsers.shopper.email, 'WrongPass1', 'Incorrect email or password'],
      [
        'locked account',
        SeedUsers.locked.email,
        SeedUsers.locked.password,
        'This account is locked. Contact support.',
      ],
    ])('rejects %s @regression', async (_case, email, password, message) => {
      await LoginScreen.signIn(email, password);
      await LoginScreen.expectFormError(message);
      await LoginScreen.expectDisplayed();
    });

    it('explains when the server is unreachable @regression', async () => {
      await mockServer.setScenario('POST /auth/login', { type: 'network' });
      await LoginScreen.signIn(SeedUsers.shopper.email, SeedUsers.shopper.password);
      await LoginScreen.expectFormError('Cannot reach the server. Check your connection.');
    });
  });

  it('restores a session injected at launch, skipping the login UI @regression', async () => {
    await App.startSignedIn();
    await CatalogScreen.waitForDisplayed();
    await LoginScreen.expectNotDisplayed();
  });

  it('signs out and clears the cart @regression', async () => {
    await App.startSignedIn();
    await CatalogScreen.waitForProducts();
    await CatalogScreen.addToCart('p-001');
    await TabBar.expectCartCount(1);

    await TabBar.open('settings');
    await SettingsScreen.signOut();
    await LoginScreen.waitForDisplayed();

    await LoginScreen.signIn(SeedUsers.shopper.email, SeedUsers.shopper.password);
    await CatalogScreen.waitForDisplayed();
    await TabBar.open('cart');
    await CartScreen.expectEmpty();
  });
});
