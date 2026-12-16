import { TestIDs } from '../../../shared/testIDs';
import { priceCentsOf } from '../matchers/element';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.cart;

class CartScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Cart screen';

  async increment(productId: string, times = 1): Promise<void> {
    await step(`Increase quantity of ${productId} x${times}`, async () => {
      for (let i = 0; i < times; i += 1) {
        await this.tap(ids.increment(productId));
      }
    });
  }

  async decrement(productId: string, times = 1): Promise<void> {
    await step(`Decrease quantity of ${productId} x${times}`, async () => {
      for (let i = 0; i < times; i += 1) {
        await this.tap(ids.decrement(productId));
      }
    });
  }

  async remove(productId: string): Promise<void> {
    await step(`Remove ${productId}`, () => this.tap(ids.remove(productId)));
  }

  async checkout(): Promise<void> {
    await step('Go to checkout', () => this.tap(ids.checkout));
  }

  async expectQuantity(productId: string, qty: number): Promise<void> {
    await detoxExpect(this.el(ids.itemQty(productId))).toHaveText(String(qty));
  }

  async expectItem(productId: string): Promise<void> {
    await detoxExpect(this.el(ids.item(productId))).toBeVisible();
  }

  async expectNoItem(productId: string): Promise<void> {
    await detoxExpect(this.el(ids.item(productId))).not.toExist();
  }

  async expectEmpty(): Promise<void> {
    await detoxExpect(this.el(ids.empty)).toBeVisible();
  }

  subtotalCents(): Promise<number> {
    return priceCentsOf(ids.subtotal);
  }

  async isIncrementEnabled(productId: string): Promise<boolean> {
    return this.isEnabled(ids.increment(productId));
  }
}

export const CartScreen = new CartScreenObject();
