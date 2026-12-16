import { waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';
import { E2EConfig } from '../config';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.orders;

class OrdersScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Orders screen';

  async expectOrder(orderId: string): Promise<void> {
    await waitFor(this.el(ids.item(orderId)))
      .toBeVisible()
      .withTimeout(E2EConfig.timeouts.default);
  }

  async expectEmpty(): Promise<void> {
    await waitFor(this.el(ids.empty)).toBeVisible().withTimeout(E2EConfig.timeouts.default);
  }

  async open(orderId: string): Promise<void> {
    await step(`Open order ${orderId}`, () => this.tap(ids.item(orderId)));
  }

  async expectDetailError(): Promise<void> {
    await waitFor(this.el(ids.detailErrorState)).toBeVisible().withTimeout(E2EConfig.timeouts.long);
  }

  async retryDetail(): Promise<void> {
    await step('Retry loading the order', () => this.tap(ids.detailRetry));
  }

  async expectDetail(status: string, total: string): Promise<void> {
    await waitFor(this.el(ids.detailScreen)).toBeVisible().withTimeout(E2EConfig.timeouts.default);
    await detoxExpect(this.el(ids.detailStatus)).toHaveText(status);
    await detoxExpect(this.el(ids.detailTotal)).toHaveText(`Total: ${total}`);
  }
}

export const OrdersScreen = new OrdersScreenObject();
