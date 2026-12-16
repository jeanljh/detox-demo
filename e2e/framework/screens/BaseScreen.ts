import { by, element, expect as detoxExpect, waitFor } from 'detox';
import { E2EConfig } from '../config';
import { attributesOf, textOf } from '../matchers/element';
import { step } from '../reporting/allure';

export abstract class BaseScreen {
  protected abstract readonly root: string;
  protected abstract readonly name: string;

  protected el(testID: string): Detox.IndexableNativeElement {
    return element(by.id(testID));
  }

  async waitForDisplayed(timeout: number = E2EConfig.timeouts.long): Promise<this> {
    await step(`${this.name} is displayed`, () =>
      waitFor(this.el(this.root)).toBeVisible().withTimeout(timeout),
    );
    return this;
  }

  async expectDisplayed(): Promise<void> {
    await detoxExpect(this.el(this.root)).toBeVisible();
  }

  async expectNotDisplayed(): Promise<void> {
    await detoxExpect(this.el(this.root)).not.toBeVisible();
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
  }

  protected text(testID: string): Promise<string> {
    return textOf(testID);
  }

  protected async isEnabled(testID: string): Promise<boolean> {
    return (await attributesOf(testID)).enabled !== false;
  }
}

export { detoxExpect };
