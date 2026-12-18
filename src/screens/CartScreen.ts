import { $$, driver } from '@wdio/globals';
import { BaseScreen } from './BaseScreen.js';
import { HeaderComponent } from './HeaderComponent.js';

export class CartScreen extends BaseScreen {
  readonly rootSelector = '~test-Cart Content';
  readonly header = new HeaderComponent();

  private readonly cartItemRow = '~test-Item';
  private readonly itemDescription = '~test-Description';
  private readonly continueShoppingButton = '~test-CONTINUE SHOPPING';
  private readonly checkoutButton = '~test-CHECKOUT';

  private removeButtonForItem(productName: string): string {
    return `//*[@content-desc="test-Item" and .//*[@content-desc="test-Description"]//android.widget.TextView[@text="${productName}"]]//*[@content-desc="test-REMOVE"]`;
  }

  async getCartItemNames(): Promise<string[]> {
    await this.waitUntilLoaded();
    await this.scrollToTop();

    const names = new Set<string>();
    for (let attempt = 0; attempt <= 4; attempt += 1) {
      const rows = await $$(this.cartItemRow);
      for (const row of rows) {
        try {
          const desc = await row.$(this.itemDescription);
          if (!(await desc.isDisplayed())) continue;
          const texts = await desc.$$('.//android.widget.TextView').getElements();
          // Skip partially scrolled rows where the item title clipped off the top edge leaving only description.
          if (texts.length >= 2) {
            const title = (await texts[0].getText()).trim();
            if (title) names.add(title);
          }
        } catch {
          // Row outside current viewport becomes readable after next scroll.
        }
      }
      const canScrollMore = await this.scrollGesture('down', 0.65);
      if (!canScrollMore) break;
    }

    return [...names];
  }

  async removeItem(productName: string): Promise<void> {
    await this.waitUntilLoaded();
    const removeSelector = this.removeButtonForItem(productName);
    if (!(await this.isVisibleNow(removeSelector))) {
      await this.scrollToTop();
      await this.scrollUntilVisible(removeSelector, 5, 'down');
    }
    await this.tap(removeSelector);
    await driver.waitUntil(async () => !(await this.isVisibleNow(removeSelector)), {
      timeoutMsg: `Expected "${productName}" to be removed from cart.`,
    });
  }

  async continueShopping(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.continueShoppingButton, 5, 'down');
    await this.tap(this.continueShoppingButton);
  }

  async proceedToCheckout(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.checkoutButton, 5, 'down');
    await this.tap(this.checkoutButton);
  }
}
