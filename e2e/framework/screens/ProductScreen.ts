import { waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';
import { E2EConfig } from '../config';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.product;

class ProductScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Product screen';

  async addToCart(): Promise<void> {
    await step('Add to cart from product page', () => this.tap(ids.addToCart));
  }

  async expectProduct(name: string, price?: string): Promise<void> {
    await detoxExpect(this.el(ids.name)).toHaveText(name);
    if (price) {
      await detoxExpect(this.el(ids.price)).toHaveText(price);
    }
  }

  async expectNotFound(): Promise<void> {
    await waitFor(this.el(ids.notFound)).toBeVisible().withTimeout(E2EConfig.timeouts.default);
  }
}

export const ProductScreen = new ProductScreenObject();
