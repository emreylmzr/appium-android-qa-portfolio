import { BaseScreen } from './BaseScreen.js';
import { ORDER_CONFIRMATION } from '../data/checkout.js';

export class CheckoutCompleteScreen extends BaseScreen {
  readonly rootSelector = '~test-CHECKOUT: COMPLETE!';

  private readonly backHomeButton = '~test-BACK HOME';
  private readonly confirmationHeader = `android=new UiSelector().text("${ORDER_CONFIRMATION.header}")`;
  private readonly confirmationBody = `android=new UiSelector().text("${ORDER_CONFIRMATION.body}")`;

  async isOrderConfirmed(): Promise<boolean> {
    await this.waitUntilLoaded();
    const headerVisible = await this.isDisplayed(this.confirmationHeader);
    const bodyVisible = await this.isDisplayed(this.confirmationBody);
    return headerVisible && bodyVisible;
  }

  async backHome(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.backHomeButton, 3, 'down');
    await this.tap(this.backHomeButton);
  }
}
