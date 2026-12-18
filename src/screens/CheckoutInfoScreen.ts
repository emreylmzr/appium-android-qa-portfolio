import { BaseScreen } from './BaseScreen.js';
import type { CustomerInfo } from '../data/checkout.js';

export class CheckoutInfoScreen extends BaseScreen {
  readonly rootSelector = '~test-Checkout: Your Info';

  private readonly firstNameInput = '~test-First Name';
  private readonly lastNameInput = '~test-Last Name';
  private readonly postalCodeInput = '~test-Zip/Postal Code';
  private readonly errorContainer = '~test-Error message';
  private readonly continueButton = '~test-CONTINUE';
  private readonly cancelButton = '~test-CANCEL';

  async fillCustomerInfo(customer: Partial<CustomerInfo>): Promise<void> {
    await this.waitUntilLoaded();
    if (customer.firstName !== undefined) {
      await this.typeText(this.firstNameInput, customer.firstName);
    }
    if (customer.lastName !== undefined) {
      await this.typeText(this.lastNameInput, customer.lastName);
    }
    if (customer.postalCode !== undefined) {
      await this.typeText(this.postalCodeInput, customer.postalCode);
    }
  }

  async tapContinue(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.continueButton, 3, 'down');
    await this.tap(this.continueButton);
  }

  async submitCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.fillCustomerInfo(customer);
    await this.tapContinue();
  }

  async getErrorMessage(): Promise<string> {
    return this.getChildText(this.errorContainer);
  }

  async cancel(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.cancelButton, 3, 'down');
    await this.tap(this.cancelButton);
  }
}
