import { BaseScreen } from './BaseScreen.js';
import type { Credentials } from '../data/users.js';

export class LoginScreen extends BaseScreen {
  readonly rootSelector = '~test-Login';

  private readonly usernameInput = '~test-Username';
  private readonly passwordInput = '~test-Password';
  private readonly loginButton = '~test-LOGIN';
  private readonly errorContainer = '~test-Error message';

  async clearInputs(): Promise<void> {
    await this.typeText(this.usernameInput, '');
    await this.typeText(this.passwordInput, '');
  }

  async isErrorDisplayed(): Promise<boolean> {
    return this.isDisplayed(this.errorContainer, 400);
  }

  async login(credentials: Credentials): Promise<void> {
    await this.waitUntilLoaded();
    await this.typeText(this.usernameInput, credentials.username);
    await this.typeText(this.passwordInput, credentials.password);
    await this.tap(this.loginButton);
  }

  async tapLoginWithoutInput(): Promise<void> {
    await this.waitUntilLoaded();
    await this.clearInputs();
    await this.tap(this.loginButton);
  }

  async getErrorMessage(): Promise<string> {
    return this.getChildText(this.errorContainer);
  }
}
