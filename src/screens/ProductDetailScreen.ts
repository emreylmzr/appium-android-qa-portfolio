import { $ } from '@wdio/globals';
import { BaseScreen } from './BaseScreen.js';
import { HeaderComponent } from './HeaderComponent.js';
import { parseUsdAmount } from '../data/catalog.js';

export class ProductDetailScreen extends BaseScreen {
  readonly rootSelector = '~test-Inventory item page';
  readonly header = new HeaderComponent();

  private readonly backToProductsButton = '~test-BACK TO PRODUCTS';
  private readonly descriptionContainer = '~test-Description';
  private readonly priceLabel = '~test-Price';
  private readonly addToCartButton = '~test-ADD TO CART';
  private readonly removeButton = '~test-REMOVE';

  async getProductTitle(): Promise<string> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.descriptionContainer, 3, 'down');
    const texts = await this.getChildTexts(this.descriptionContainer);
    if (texts.length === 0) {
      throw new Error('Expected product title text inside ~test-Description.');
    }
    return texts[0];
  }

  async getProductDescription(): Promise<string> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.descriptionContainer, 3, 'down');
    const texts = await this.getChildTexts(this.descriptionContainer);
    if (texts.length < 2) {
      throw new Error('Expected product description text inside ~test-Description.');
    }
    return texts[1];
  }

  async getPrice(): Promise<number> {
    await this.waitUntilLoaded();
    // Large hero image pushes price and action buttons below the initial fold on phones.
    await this.scrollUntilVisible(this.priceLabel, 4, 'down');
    return parseUsdAmount(await this.getText(this.priceLabel));
  }

  async addToCart(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.addToCartButton, 5, 'down');
    await this.tap(this.addToCartButton);
    await $(this.removeButton).waitForDisplayed();
  }

  async removeFromCart(): Promise<void> {
    await this.waitUntilLoaded();
    await this.scrollUntilVisible(this.removeButton, 5, 'down');
    await this.tap(this.removeButton);
    await $(this.addToCartButton).waitForDisplayed();
  }

  async goBackToProducts(): Promise<void> {
    await this.waitUntilLoaded();
    await this.tap(this.backToProductsButton);
  }
}
