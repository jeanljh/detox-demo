import { waitFor } from 'detox';
import type { Address } from '../../../shared/apiTypes';
import { TestIDs } from '../../../shared/testIDs';
import { E2EConfig } from '../config';
import type { TestCard } from '../data/builders';
import { priceCentsOf } from '../matchers/element';
import { step } from '../reporting/allure';
import { BaseScreen, detoxExpect } from './BaseScreen';

const ids = TestIDs.checkout;

export type CheckoutField = keyof Address | keyof TestCard;

class CheckoutScreenObject extends BaseScreen {
  protected readonly root = ids.screen;
  protected readonly name = 'Checkout screen';

  async fillAddress(a: Address): Promise<void> {
    await step('Fill shipping address', async () => {
      await this.fill(ids.fullName, a.fullName);
      await this.fill(ids.street, a.street);
      await this.fill(ids.city, a.city);
      await this.fill(ids.postcode, a.postcode);
    });
  }

  async continueToPayment(): Promise<void> {
    await this.tap(ids.toPayment);
  }

  async fillPayment(card: TestCard): Promise<void> {
    await step('Fill payment details', async () => {
      await this.fill(ids.cardNumber, card.cardNumber, { realTyping: true });
      await this.fill(ids.expiry, card.expiry.replace('/', ''), { realTyping: true });
      await this.fill(ids.cvc, card.cvc);
    });
  }

  async continueToReview(): Promise<void> {
    await this.tap(ids.toReview);
  }

  async placeOrder(): Promise<void> {
    await step('Place order', async () => {
      await this.scrollTo(ids.placeOrder, ids.screen);
      await this.tap(ids.placeOrder);
    });
  }

  async expectStep(n: 1 | 2 | 3): Promise<void> {
    const name = ['Address', 'Payment', 'Review'][n - 1];
    await detoxExpect(this.el(ids.stepIndicator)).toHaveText(`Step ${n} of 3 · ${name}`);
  }

  async expectFieldError(field: CheckoutField, message: string): Promise<void> {
    await detoxExpect(this.el(ids.fieldError(field))).toHaveText(message);
  }

  async expectSubmitError(message: string): Promise<void> {
    await waitFor(this.el(ids.submitError)).toHaveText(message).withTimeout(E2EConfig.timeouts.long);
  }

  async expectCardNumberFormatted(formatted: string): Promise<void> {
    await detoxExpect(this.el(ids.cardNumber)).toHaveText(formatted);
  }

  reviewTotalCents(): Promise<number> {
    return priceCentsOf(ids.reviewTotal);
  }
}

export const CheckoutScreen = new CheckoutScreenObject();
