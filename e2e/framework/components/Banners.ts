import { by, element, expect as detoxExpect, waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';

export const OfflineBanner = {
  async expectShown(): Promise<void> {
    await waitFor(element(by.id(TestIDs.app.offlineBanner)))
      .toBeVisible()
      .withTimeout(15_000);
  },
  async expectHidden(): Promise<void> {
    await waitFor(element(by.id(TestIDs.app.offlineBanner)))
      .not.toExist()
      .withTimeout(15_000);
  },
};

export const PromoBanner = {
  async expectShown(): Promise<void> {
    await detoxExpect(element(by.id(TestIDs.app.promoBanner))).toBeVisible();
  },
  async expectHidden(): Promise<void> {
    await detoxExpect(element(by.id(TestIDs.app.promoBanner))).not.toExist();
  },
};
