import { BaseScreen } from './BaseScreen.js';
import { parseUsdAmount } from '../data/catalog.js';
import type { OrderSummary } from '../data/checkout.js';

export class CheckoutOverviewScreen extends BaseScreen {
  readonly rootSelector = '~test-CHECKOUT: OVERVIEW';

  private readonly subtotalLabel = 'android=new UiSelector().textStartsWith("Item total:")';
  private readonly taxLabel = 'android=new UiSelector().textStartsWith("Tax:")';
  private readonly totalLabel = 'android=new UiSelector().textStartsWith("Total:")';
  private readonly finishButton = '~test-FINISH';
  private readonly cancelButton = '~test-CANCEL';

  async getOrderSummary(): Promise<OrderSummary> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.totalLabel, 5, 'down');
    const subtotal = parseUsdAmount(await this.getText(this.subtotalLabel));
    const tax = parseUsdAmount(await this.getText(this.taxLabel));
    const total = parseUsdAmount(await this.getText(this.totalLabel));
    return { subtotal, tax, total };
  }

  async finishOrder(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.finishButton, 5, 'down');
    await this.tap(this.finishButton);
  }

  async cancelOrder(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.cancelButton, 5, 'down');
    await this.tap(this.cancelButton);
  }
}
