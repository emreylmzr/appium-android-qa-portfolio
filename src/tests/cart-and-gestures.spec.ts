import { driver, expect } from '@wdio/globals';
import { PRODUCTS } from '../data/catalog.js';
import { CartScreen } from '../screens/CartScreen.js';
import { ProductDetailScreen } from '../screens/ProductDetailScreen.js';
import { allureStep, attachScreenEvidence, tagBehavior } from './helpers/allure.js';
import { loginAsStandardUser } from './helpers/appState.js';

const FEATURE = 'Gestures & Shopping Cart';

describe('Android gestures & shopping cart management', () => {
  it('@smoke scrolls to a below-the-fold product and updates the header cart badge', async () => {
    tagBehavior(FEATURE, 'Below-the-fold scroll gesture & badge sync', 'critical');

    const catalogScreen = await allureStep('Log in as standard user', () => loginAsStandardUser());
    expect(await catalogScreen.header.getCartItemCount()).toBe(0);

    await allureStep('Scroll to below-the-fold product and add to cart', async () => {
      await catalogScreen.addProductToCart(PRODUCTS.onesie.name);
      expect(await catalogScreen.header.getCartItemCount()).toBe(1);
    });

    await allureStep('Remove product from catalog and verify badge clears', async () => {
      await catalogScreen.removeProductFromCart(PRODUCTS.onesie.name);
      expect(await catalogScreen.header.getCartItemCount()).toBe(0);
    });
  });

  it('adds items from catalog and details view, removes an item in cart, and resumes shopping', async () => {
    tagBehavior(FEATURE, 'Multi-screen cart synchronization', 'critical');

    const catalogScreen = await allureStep('Log in and add catalog + detail items', async () => {
      const screen = await loginAsStandardUser();
      await screen.addProductToCart(PRODUCTS.backpack.name);
      await screen.openProductDetails(PRODUCTS.fleeceJacket.name);
      return screen;
    });

    const detailScreen = new ProductDetailScreen();
    await allureStep('Add second item from details and open cart', async () => {
      await detailScreen.addToCart();
      expect(await detailScreen.header.getCartItemCount()).toBe(2);
      await detailScreen.header.openCart();
    });

    const cartScreen = new CartScreen();
    await allureStep('Verify cart items, remove one, and resume shopping', async () => {
      await cartScreen.waitUntilLoaded();
      const initialCartItems = await cartScreen.getCartItemNames();
      expect(initialCartItems).toEqual([PRODUCTS.backpack.name, PRODUCTS.fleeceJacket.name]);

      await cartScreen.removeItem(PRODUCTS.backpack.name);
      expect(await cartScreen.getCartItemNames()).toEqual([PRODUCTS.fleeceJacket.name]);
      expect(await cartScreen.header.getCartItemCount()).toBe(1);
      await attachScreenEvidence('Shopping cart after removal');

      await cartScreen.continueShopping();
      await catalogScreen.waitUntilLoaded();
    });
  });

  it('preserves cart badge count across Android background-to-foreground transition', async () => {
    tagBehavior(FEATURE, 'Background/foreground cart persistence', 'critical');

    const catalogScreen = await allureStep('Log in and add item before backgrounding', async () => {
      const screen = await loginAsStandardUser();
      await screen.addProductToCart(PRODUCTS.backpack.name);
      expect(await screen.header.getCartItemCount()).toBe(1);
      return screen;
    });

    await allureStep('Background app briefly and verify cart badge persists', async () => {
      await driver.background(1);
      await catalogScreen.waitUntilLoaded();
      expect(await catalogScreen.header.getCartItemCount()).toBe(1);
    });
  });
});
