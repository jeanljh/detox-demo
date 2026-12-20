import { by, element, expect as detoxExpect, waitFor } from 'detox';
import { E2EConfig } from '../config';
import { textOf } from '../matchers/element';
import { step } from '../reporting/allure';

// On iOS a view's own children count as covering it, so a full screen scores low.
const SCREEN_VISIBLE_PERCENT = 10;
const SCROLL_SETTLE_MS = 300;

export abstract class BaseScreen {
  protected abstract readonly root: string;
  protected abstract readonly name: string;

  protected el(testID: string): Detox.IndexableNativeElement {
    return element(by.id(testID));
  }

  async waitForDisplayed(timeout: number = E2EConfig.timeouts.long): Promise<this> {
    await step(`${this.name} is displayed`, () =>
      waitFor(this.el(this.root)).toBeVisible(SCREEN_VISIBLE_PERCENT).withTimeout(timeout),
    );
    return this;
  }

  async expectDisplayed(): Promise<void> {
    await detoxExpect(this.el(this.root)).toBeVisible(SCREEN_VISIBLE_PERCENT);
  }

  async expectNotDisplayed(): Promise<void> {
    await detoxExpect(this.el(this.root)).not.toBeVisible(SCREEN_VISIBLE_PERCENT);
  }

  protected async tap(testID: string): Promise<void> {
    await this.el(testID).tap();
  }

  // Use realTyping when key events matter, e.g. input masks.
  protected async fill(testID: string, value: string, { realTyping = false } = {}): Promise<void> {
    const field = this.el(testID);
    if (realTyping) {
      await field.clearText();
      await field.typeText(value);
    } else {
      await field.replaceText(value);
    }
  }

  protected async scrollTo(
    testID: string,
    listID: string,
    direction: Detox.Direction = 'down',
  ): Promise<void> {
    await waitFor(this.el(testID)).toBeVisible().whileElement(by.id(listID)).scroll(250, direction);
    // React Native ignores a tap while the list is still moving.
    await new Promise(resolve => setTimeout(resolve, SCROLL_SETTLE_MS));
  }

  protected text(testID: string): Promise<string> {
    return textOf(testID);
  }
}

export { detoxExpect };
