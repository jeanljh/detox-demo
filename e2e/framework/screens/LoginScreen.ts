import { waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.login;

class LoginScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Login screen';

  async signIn(email: string, password: string): Promise<void> {
    await step(`Sign in as ${email}`, async () => {
      await this.fill(ids.email, email);
      await this.fill(ids.password, password);
      await this.tap(ids.submit);
    });
  }

  async expectFieldErrors(errors: { email?: string; password?: string }): Promise<void> {
    if (errors.email) {
      await detoxExpect(this.el(ids.emailError)).toHaveText(errors.email);
    } else {
      await detoxExpect(this.el(ids.emailError)).not.toExist();
    }
    if (errors.password) {
      await detoxExpect(this.el(ids.passwordError)).toHaveText(errors.password);
    } else {
      await detoxExpect(this.el(ids.passwordError)).not.toExist();
    }
  }

  async expectFormError(message: string): Promise<void> {
    await waitFor(this.el(ids.formError)).toHaveText(message).withTimeout(10_000);
  }
}

export const LoginScreen = new LoginScreenObject();
