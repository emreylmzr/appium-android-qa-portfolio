import { $ } from '@wdio/globals';
import { BaseScreen } from './BaseScreen.js';

export class HeaderComponent extends BaseScreen {
  readonly rootSelector = '~test-Menu';

  private readonly menuButton = '~test-Menu';
  private readonly cartButton = '~test-Cart';
  private readonly allItemsLink = '~test-ALL ITEMS';
  private readonly logoutLink = '~test-LOGOUT';
  private readonly resetAppStateLink = '~test-RESET APP STATE';
  private readonly closeMenuButton = '~test-Close';

  async openCart(): Promise<void> {
    await this.tap(this.cartButton);
  }

  async getCartItemCount(): Promise<number> {
    await $(this.cartButton).waitForDisplayed();
    const badgeLabels = await $(this.cartButton).$$('.//android.widget.TextView').getElements();
    if (badgeLabels.length === 0) {
      return 0;
    }
    const rawCount = (await badgeLabels[0].getText()).trim();
    return Number.parseInt(rawCount, 10) || 0;
  }

  async openMenu(): Promise<void> {
    await this.tap(this.menuButton);
    await $(this.logoutLink).waitForDisplayed();
  }

  async closeMenu(): Promise<void> {
    await this.tap(this.closeMenuButton);
    await this.waitForDisappear(this.logoutLink);
  }

  async tapAllItems(): Promise<void> {
    await this.openMenu();
    await this.tap(this.allItemsLink);
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    // Selecting RESET APP STATE clears the cart and automatically closes the drawer.
    await this.tap(this.resetAppStateLink);
    await this.waitForDisappear(this.logoutLink);
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.tap(this.logoutLink);
    await this.waitForDisappear(this.logoutLink);
  }
}
