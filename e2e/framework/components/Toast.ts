import { by, element, waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';
import { withoutSync } from '../device/sync';

export const Toast = {
  // With sync on, Detox can wait until the toast is already gone.
  async expectAfter(action: () => Promise<void>, message: string): Promise<void> {
    await withoutSync(async () => {
      await action();
      await waitFor(element(by.id(TestIDs.app.toastText)))
        .toHaveText(message)
        .withTimeout(5_000);
    });
  },
};
