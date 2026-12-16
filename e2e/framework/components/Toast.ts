import { by, element, waitFor } from 'detox';
import { TestIDs } from '../../../shared/testIDs';

export const Toast = {
  async expectMessage(message: string): Promise<void> {
    await waitFor(element(by.id(TestIDs.app.toastText)))
      .toHaveText(message)
      .withTimeout(5_000);
  },
};
