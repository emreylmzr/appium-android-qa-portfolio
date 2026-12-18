import { driver, expect } from '@wdio/globals';
import { PRODUCTS } from '../data/catalog.js';
import { CartScreen } from '../screens/CartScreen.js';
import { ProductDetailScreen } from '../screens/ProductDetailScreen.js';
import { loginAsStandardUser } from './helpers/appState.js';

describe('Android gestures & shopping cart management', () => {
  it('@smoke scrolls to a below-the-fold product and updates the header cart badge', async () => {
    const catalogScreen = await loginAsStandardUser();
    expect(await catalogScreen.header.getCartItemCount()).toBe(0);

    await catalogScreen.addProductToCart(PRODUCTS.onesie.name);
    expect(await catalogScreen.header.getCartItemCount()).toBe(1);

    await catalogScreen.removeProductFromCart(PRODUCTS.onesie.name);
    expect(await catalogScreen.header.getCartItemCount()).toBe(0);
  });

  it('adds items from catalog and details view, removes an item in cart, and resumes shopping', async () => {
    const catalogScreen = await loginAsStandardUser();

    await catalogScreen.addProductToCart(PRODUCTS.backpack.name);
    await catalogScreen.openProductDetails(PRODUCTS.fleeceJacket.name);

    const detailScreen = new ProductDetailScreen();
    await detailScreen.addToCart();
    expect(await detailScreen.header.getCartItemCount()).toBe(2);

    await detailScreen.header.openCart();

    const cartScreen = new CartScreen();
    await cartScreen.waitUntilLoaded();
    const initialCartItems = await cartScreen.getCartItemNames();
    expect(initialCartItems).toEqual([PRODUCTS.backpack.name, PRODUCTS.fleeceJacket.name]);

    await cartScreen.removeItem(PRODUCTS.backpack.name);
    expect(await cartScreen.getCartItemNames()).toEqual([PRODUCTS.fleeceJacket.name]);
    expect(await cartScreen.header.getCartItemCount()).toBe(1);

    await cartScreen.continueShopping();
    await catalogScreen.waitUntilLoaded();
  });

  it('preserves cart badge count across Android background-to-foreground transition', async () => {
    const catalogScreen = await loginAsStandardUser();
    await catalogScreen.addProductToCart(PRODUCTS.backpack.name);
    expect(await catalogScreen.header.getCartItemCount()).toBe(1);

    await driver.background(1);
    await catalogScreen.waitUntilLoaded();
    expect(await catalogScreen.header.getCartItemCount()).toBe(1);
  });
});
