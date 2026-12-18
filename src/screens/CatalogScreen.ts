import { $, $$ } from '@wdio/globals';
import { BaseScreen } from './BaseScreen.js';
import { HeaderComponent } from './HeaderComponent.js';
import {
  ALL_PRODUCTS,
  SORT_LABELS,
  parseUsdAmount,
  type ProductInfo,
  type SortOption,
} from '../data/catalog.js';

export class CatalogScreen extends BaseScreen {
  readonly rootSelector = '~test-PRODUCTS';
  readonly header = new HeaderComponent();

  private readonly sortButton = '~test-Modal Selector Button';
  // react-native-modal-selector renders a native dialog with plain text rather than test-* IDs.
  private readonly sortModalHeader = 'android=new UiSelector().text("Sort items by...")';
  private readonly layoutToggleButton = '~test-Toggle';
  private readonly productCard = '~test-Item';
  private readonly itemTitle = '~test-Item title';
  private readonly itemPrice = '~test-Price';

  private productTitleSelector(productName: string): string {
    return `android=new UiSelector().description("test-Item title").text("${productName}")`;
  }

  private productActionSelector(productName: string, actionDesc: 'test-ADD TO CART' | 'test-REMOVE'): string {
    return `//*[@content-desc="test-Item" and .//*[@content-desc="test-Item title" and @text="${productName}"]]//*[@content-desc="${actionDesc}"]`;
  }

  async toggleLayout(): Promise<void> {
    await this.waitUntilLoaded();
    await this.tap(this.layoutToggleButton);
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.waitUntilLoaded();
    await this.tap(this.sortButton);
    await $(this.sortModalHeader).waitForDisplayed();
    await this.tap(`android=new UiSelector().text("${SORT_LABELS[option]}")`);
    await this.waitForDisappear(this.sortModalHeader);
  }

  async collectAllProducts(maxScrolls = 6): Promise<ProductInfo[]> {
    await this.waitUntilLoaded();
    await this.scrollToTop();

    const collected = new Map<string, ProductInfo>();

    for (let attempt = 0; attempt <= maxScrolls; attempt += 1) {
      const cards = await $$(this.productCard);
      for (const card of cards) {
        try {
          const titleEl = await card.$(this.itemTitle);
          const priceEl = await card.$(this.itemPrice);
          if (!(await titleEl.isDisplayed()) || !(await priceEl.isDisplayed())) {
            continue;
          }

          const name = (await titleEl.getText()).trim();
          const priceText = (await priceEl.getText()).trim();
          if (name && priceText && !collected.has(name)) {
            collected.set(name, { name, price: parseUsdAmount(priceText) });
          }
        } catch {
          // Cards partially clipped near the viewport bottom become readable on the next scroll.
        }
      }

      if (collected.size >= ALL_PRODUCTS.length) {
        break;
      }
      const canScrollMore = await this.scrollGesture('down', 0.65);
      if (!canScrollMore) {
        break;
      }
    }

    return [...collected.values()];
  }

  private async ensureTargetVisible(selector: string): Promise<void> {
    if (await this.isVisibleNow(selector)) {
      return;
    }
    await this.scrollToTop();
    await this.scrollUntilVisible(selector, 6, 'down');
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.waitUntilLoaded();
    const addButton = this.productActionSelector(productName, 'test-ADD TO CART');
    await this.ensureTargetVisible(addButton);
    await this.tap(addButton);
    await $(this.productActionSelector(productName, 'test-REMOVE')).waitForDisplayed();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.waitUntilLoaded();
    const removeButton = this.productActionSelector(productName, 'test-REMOVE');
    await this.ensureTargetVisible(removeButton);
    await this.tap(removeButton);
    await $(this.productActionSelector(productName, 'test-ADD TO CART')).waitForDisplayed();
  }

  async openProductDetails(productName: string): Promise<void> {
    await this.waitUntilLoaded();
    const titleSelector = this.productTitleSelector(productName);
    await this.ensureTargetVisible(titleSelector);
    await this.tap(titleSelector);
  }
}
