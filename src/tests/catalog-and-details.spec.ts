import { driver, expect } from '@wdio/globals';
import {
  ALL_PRODUCTS,
  PRODUCTS,
  sortCatalog,
  type SortOption,
} from '../data/catalog.js';
import { ProductDetailScreen } from '../screens/ProductDetailScreen.js';
import { loginAsStandardUser } from './helpers/appState.js';

describe('Product catalog, sorting & details', () => {
  it('@smoke lists all six catalog products and supports grid/list layout toggle', async () => {
    const catalogScreen = await loginAsStandardUser();

    const listedProducts = await catalogScreen.collectAllProducts();
    expect(sortCatalog(listedProducts, 'az')).toEqual(sortCatalog(ALL_PRODUCTS, 'az'));

    await catalogScreen.toggleLayout();
    expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);

    // Toggle back to default grid view so state stays predictable.
    await catalogScreen.toggleLayout();
    expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
  });

  const sortOptions: readonly SortOption[] = ['az', 'za', 'lohi', 'hilo'];
  for (const option of sortOptions) {
    it(`sorts catalog items deterministically by "${option}"`, async () => {
      const catalogScreen = await loginAsStandardUser();
      await catalogScreen.sortBy(option);

      const actualOrder = await catalogScreen.collectAllProducts();
      const expectedOrder = sortCatalog(ALL_PRODUCTS, option);

      expect(actualOrder.map((item) => item.price)).toEqual(
        expectedOrder.map((item) => item.price),
      );

      if (option === 'az' || option === 'za') {
        expect(actualOrder.map((item) => item.name)).toEqual(
          expectedOrder.map((item) => item.name),
        );
      } else {
        // Two T-shirts tie at $15.99, so verify exact item preservation without assuming tie order.
        expect(sortCatalog(actualOrder, 'az')).toEqual(sortCatalog(ALL_PRODUCTS, 'az'));
      }
    });
  }

  it('opens product details with matching title, description, and price and navigates back', async () => {
    const catalogScreen = await loginAsStandardUser();
    await catalogScreen.openProductDetails(PRODUCTS.fleeceJacket.name);

    const detailScreen = new ProductDetailScreen();
    await detailScreen.waitUntilLoaded();

    expect(await detailScreen.getProductTitle()).toBe(PRODUCTS.fleeceJacket.name);
    expect((await detailScreen.getProductDescription()).length).toBeGreaterThan(20);
    expect(await detailScreen.getPrice()).toBe(PRODUCTS.fleeceJacket.price);

    await detailScreen.goBackToProducts();
    await catalogScreen.waitUntilLoaded();
  });

  it('returns to catalog instead of exiting when pressing Android hardware back from details', async () => {
    const catalogScreen = await loginAsStandardUser();
    await catalogScreen.openProductDetails(PRODUCTS.backpack.name);

    const detailScreen = new ProductDetailScreen();
    await detailScreen.waitUntilLoaded();

    await driver.back();
    await catalogScreen.waitUntilLoaded();
    expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
  });
});
