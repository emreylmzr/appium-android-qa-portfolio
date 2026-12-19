import { driver, expect } from '@wdio/globals';
import {
  ALL_PRODUCTS,
  PRODUCTS,
  sortCatalog,
  type SortOption,
} from '../data/catalog.js';
import { ProductDetailScreen } from '../screens/ProductDetailScreen.js';
import { allureStep, attachScreenEvidence, tagBehavior } from './helpers/allure.js';
import { loginAsStandardUser } from './helpers/appState.js';

const FEATURE = 'Catalog & Details';

describe('Product catalog, sorting & details', () => {
  it('@smoke lists all six catalog products and supports grid/list layout toggle', async () => {
    tagBehavior(FEATURE, 'Catalog scan & layout toggle', 'critical');

    const catalogScreen = await allureStep('Log in as standard user', () => loginAsStandardUser());

    await allureStep('Scan all 6 products across catalog scroll range', async () => {
      const listedProducts = await catalogScreen.collectAllProducts();
      expect(sortCatalog(listedProducts, 'az')).toEqual(sortCatalog(ALL_PRODUCTS, 'az'));
    });

    await allureStep('Toggle list layout and restore default grid layout', async () => {
      await catalogScreen.toggleLayout();
      expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
      await attachScreenEvidence('Catalog list layout');

      // Toggle back to default grid view so state stays predictable.
      await catalogScreen.toggleLayout();
      expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
    });
  });

  const sortOptions: readonly SortOption[] = ['az', 'za', 'lohi', 'hilo'];
  for (const option of sortOptions) {
    it(`sorts catalog items deterministically by "${option}"`, async () => {
      tagBehavior(FEATURE, 'Catalog sorting', 'normal');

      const catalogScreen = await allureStep('Log in as standard user', () => loginAsStandardUser());
      await allureStep(`Apply "${option}" sort option`, () => catalogScreen.sortBy(option));

      await allureStep('Verify sorted product order across catalog', async () => {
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
    });
  }

  it('opens product details with matching title, description, and price and navigates back', async () => {
    tagBehavior(FEATURE, 'Product details verification', 'normal');

    const catalogScreen = await allureStep('Log in and open product details', async () => {
      const screen = await loginAsStandardUser();
      await screen.openProductDetails(PRODUCTS.fleeceJacket.name);
      return screen;
    });

    const detailScreen = new ProductDetailScreen();
    await allureStep('Verify product title, description, and price', async () => {
      await detailScreen.waitUntilLoaded();
      expect(await detailScreen.getProductTitle()).toBe(PRODUCTS.fleeceJacket.name);
      expect((await detailScreen.getProductDescription()).length).toBeGreaterThan(20);
      expect(await detailScreen.getPrice()).toBe(PRODUCTS.fleeceJacket.price);
    });
    await attachScreenEvidence('Product detail view');

    await allureStep('Navigate back to catalog', async () => {
      await detailScreen.goBackToProducts();
      await catalogScreen.waitUntilLoaded();
    });
  });

  it('returns to catalog instead of exiting when pressing Android hardware back from details', async () => {
    tagBehavior(FEATURE, 'Android hardware back navigation', 'normal');

    const catalogScreen = await allureStep('Log in and open product details', async () => {
      const screen = await loginAsStandardUser();
      await screen.openProductDetails(PRODUCTS.backpack.name);
      return screen;
    });

    const detailScreen = new ProductDetailScreen();
    await detailScreen.waitUntilLoaded();

    await allureStep('Press Android hardware back and verify catalog remains open', async () => {
      await driver.back();
      await catalogScreen.waitUntilLoaded();
      expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
    });
  });
});
