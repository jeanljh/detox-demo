import { by, waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';
import { E2EConfig } from '../config';
import { withoutSync } from '../device/sync';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.catalog;

class CatalogScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Catalog screen';

  async waitForProducts(): Promise<void> {
    await waitFor(this.el(ids.list)).toBeVisible().withTimeout(E2EConfig.timeouts.long);
  }

  // With sync on, Detox waits out the search debounce after every key.
  async search(term: string): Promise<void> {
    await step(`Search for "${term}"`, () =>
      withoutSync(() => this.fill(ids.search, term, { realTyping: true })),
    );
  }

  async clearSearch(): Promise<void> {
    await this.tap(ids.clearSearch);
  }

  async filterByCategory(categoryId: string): Promise<void> {
    await step(`Filter by category ${categoryId}`, () => this.tap(ids.categoryChip(categoryId)));
  }

  async openProduct(productId: string): Promise<void> {
    await step(`Open product ${productId}`, async () => {
      await this.scrollTo(ids.productCard(productId), ids.list);
      await this.tap(ids.productName(productId));
    });
  }

  async addToCart(productId: string): Promise<void> {
    await step(`Add ${productId} to cart from catalog`, async () => {
      await this.scrollTo(ids.addToCart(productId), ids.list);
      await this.tap(ids.addToCart(productId));
    });
  }

  async scrollToEnd(): Promise<void> {
    await step('Scroll to the end of the catalog', () =>
      waitFor(this.el(ids.endOfList)).toBeVisible().whileElement(by.id(ids.list)).scroll(600, 'down'),
    );
  }

  async pullToRefresh(): Promise<void> {
    await step('Pull to refresh', () => this.el(ids.list).swipe('down', 'slow', 0.9, 0.5, 0.15));
  }

  async retry(): Promise<void> {
    await this.tap(ids.retry);
  }

  async expectProductVisible(productId: string): Promise<void> {
    await waitFor(this.el(ids.productCard(productId)))
      .toBeVisible()
      .withTimeout(E2EConfig.timeouts.default);
  }

  async expectProductAbsent(productId: string): Promise<void> {
    await waitFor(this.el(ids.productCard(productId)))
      .not.toExist()
      .withTimeout(E2EConfig.timeouts.default);
  }

  async expectProductName(productId: string, name: string): Promise<void> {
    await detoxExpect(this.el(ids.productName(productId))).toHaveText(name);
  }

  async expectEmptyState(): Promise<void> {
    await waitFor(this.el(ids.emptyState)).toBeVisible().withTimeout(E2EConfig.timeouts.default);
  }

  async expectErrorState(): Promise<void> {
    await waitFor(this.el(ids.errorState)).toBeVisible().withTimeout(E2EConfig.timeouts.long);
  }

  async expectSkeleton(): Promise<void> {
    await detoxExpect(this.el(ids.skeleton)).toBeVisible();
  }

  async expectAddDisabled(productId: string): Promise<void> {
    await this.scrollTo(ids.addToCart(productId), ids.list);
    if (await this.isEnabled(ids.addToCart(productId))) {
      throw new Error(`Add button for ${productId} should be disabled`);
    }
  }
}

export const CatalogScreen = new CatalogScreenObject();
