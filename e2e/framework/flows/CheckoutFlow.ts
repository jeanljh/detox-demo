import type { Address } from '../../../shared/apiTypes';
import type { TestCard } from '../data/builders';
import { step } from '../reporting/allure';
import { CartScreen, CheckoutScreen } from '../screens';

export const CheckoutFlow = {
  async proceedToReview(address: Address, card: TestCard): Promise<void> {
    await step('Proceed through checkout to review', async () => {
      await CartScreen.checkout();
      await CheckoutScreen.waitForDisplayed();
      await CheckoutScreen.fillAddress(address);
      await CheckoutScreen.continueToPayment();
      await CheckoutScreen.expectStep(2);
      await CheckoutScreen.fillPayment(card);
      await CheckoutScreen.continueToReview();
      await CheckoutScreen.expectStep(3);
    });
  },
};
