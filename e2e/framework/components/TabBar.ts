import { by, element, expect as detoxExpect, waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';
import { step } from '../reporting/allure';

type Tab = 'catalog' | 'cart' | 'orders' | 'settings';

export const TabBar = {
  async open(tab: Tab): Promise<void> {
    await step(`Open ${tab} tab`, () => element(by.id(TestIDs.tabs[tab])).tap());
  },

  async expectCartCount(count: number): Promise<void> {
    // React Navigation renders every tab icon twice.
    const badge = element(by.id(TestIDs.tabs.cartBadge)).atIndex(0);
    if (count === 0) {
      await detoxExpect(badge).not.toExist();
      return;
    }
    await waitFor(badge).toBeVisible().withTimeout(5_000);
    await detoxExpect(badge).toHaveLabel(`${count} items in cart`);
  },
};
