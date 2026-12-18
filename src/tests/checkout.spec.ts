import { expect } from '@wdio/globals';
import { PRODUCTS } from '../data/catalog.js';
import {
  CHECKOUT_ERRORS,
  VALID_CUSTOMER,
  calculateExpectedTotals,
} from '../data/checkout.js';
import { CartScreen } from '../screens/CartScreen.js';
import { CheckoutCompleteScreen } from '../screens/CheckoutCompleteScreen.js';
import { CheckoutInfoScreen } from '../screens/CheckoutInfoScreen.js';
import { CheckoutOverviewScreen } from '../screens/CheckoutOverviewScreen.js';
import { loginAsStandardUser } from './helpers/appState.js';

describe('End-to-end checkout flow', () => {
  it('enforces required customer fields on checkout step one', async () => {
    const catalogScreen = await loginAsStandardUser();
    await catalogScreen.addProductToCart(PRODUCTS.backpack.name);
    await catalogScreen.header.openCart();

    const cartScreen = new CartScreen();
    await cartScreen.proceedToCheckout();

    const infoScreen = new CheckoutInfoScreen();
    await infoScreen.tapContinue();
    expect(await infoScreen.getErrorMessage()).toBe(CHECKOUT_ERRORS.firstNameRequired);

    await infoScreen.fillCustomerInfo({ firstName: VALID_CUSTOMER.firstName });
    await infoScreen.tapContinue();
    expect(await infoScreen.getErrorMessage()).toBe(CHECKOUT_ERRORS.lastNameRequired);

    await infoScreen.fillCustomerInfo({ lastName: VALID_CUSTOMER.lastName });
    await infoScreen.tapContinue();
    expect(await infoScreen.getErrorMessage()).toBe(CHECKOUT_ERRORS.postalCodeRequired);
  });

  it('@smoke completes full order checkout and reconciles subtotal, 8% tax, and total', async () => {
    const catalogScreen = await loginAsStandardUser();

    await catalogScreen.addProductToCart(PRODUCTS.backpack.name);
    await catalogScreen.addProductToCart(PRODUCTS.onesie.name);
    expect(await catalogScreen.header.getCartItemCount()).toBe(2);

    await catalogScreen.header.openCart();

    const cartScreen = new CartScreen();
    await cartScreen.proceedToCheckout();

    const infoScreen = new CheckoutInfoScreen();
    await infoScreen.submitCustomerInfo(VALID_CUSTOMER);

    const overviewScreen = new CheckoutOverviewScreen();
    const actualSummary = await overviewScreen.getOrderSummary();
    const expectedSummary = calculateExpectedTotals([
      PRODUCTS.backpack.price,
      PRODUCTS.onesie.price,
    ]);
    expect(actualSummary).toEqual(expectedSummary);

    await overviewScreen.finishOrder();

    const completeScreen = new CheckoutCompleteScreen();
    expect(await completeScreen.isOrderConfirmed()).toBe(true);

    await completeScreen.backHome();
    await catalogScreen.waitUntilLoaded();
    expect(await catalogScreen.header.getCartItemCount()).toBe(0);
  });
});
