import { TestIDs } from '../../../shared/testIDs';
import { step } from '../reporting/allure';
import { BaseScreen } from './BaseScreen';

const ids = TestIDs.confirmation;

class ConfirmationScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Order confirmation';

  orderId(): Promise<string> {
    return this.text(ids.orderId);
  }

  async continueShopping(): Promise<void> {
    await step('Continue shopping', () => this.tap(ids.done));
  }
}

export const ConfirmationScreen = new ConfirmationScreenObject();
