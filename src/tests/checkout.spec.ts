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
import { allureStep, attachScreenEvidence, tagBehavior } from './helpers/allure.js';
import { loginAsStandardUser } from './helpers/appState.js';

const FEATURE = 'Checkout & Reconciliation';

describe('End-to-end checkout flow', () => {
  it('enforces required customer fields on checkout step one', async () => {
    tagBehavior(FEATURE, 'Checkout step-1 required field validation', 'critical');

    await allureStep('Add item and navigate to checkout step one', async () => {
      const catalogScreen = await loginAsStandardUser();
      await catalogScreen.addProductToCart(PRODUCTS.backpack.name);
      await catalogScreen.header.openCart();

      const cartScreen = new CartScreen();
      await cartScreen.proceedToCheckout();
    });

    const infoScreen = new CheckoutInfoScreen();
    await allureStep('Verify sequential required field validation errors', async () => {
      await infoScreen.tapContinue();
      expect(await infoScreen.getErrorMessage()).toBe(CHECKOUT_ERRORS.firstNameRequired);

      await infoScreen.fillCustomerInfo({ firstName: VALID_CUSTOMER.firstName });
      await infoScreen.tapContinue();
      expect(await infoScreen.getErrorMessage()).toBe(CHECKOUT_ERRORS.lastNameRequired);

      await infoScreen.fillCustomerInfo({ lastName: VALID_CUSTOMER.lastName });
      await infoScreen.tapContinue();
      expect(await infoScreen.getErrorMessage()).toBe(CHECKOUT_ERRORS.postalCodeRequired);
    });
  });

  it('@smoke completes full order checkout and reconciles subtotal, 8% tax, and total', async () => {
    tagBehavior(FEATURE, 'E2E order checkout & 8% tax reconciliation', 'blocker');

    const catalogScreen = await allureStep('Log in and add two items to cart', async () => {
      const screen = await loginAsStandardUser();
      await screen.addProductToCart(PRODUCTS.backpack.name);
      await screen.addProductToCart(PRODUCTS.onesie.name);
      expect(await screen.header.getCartItemCount()).toBe(2);
      return screen;
    });

    await allureStep('Open cart and submit customer shipping details', async () => {
      await catalogScreen.header.openCart();

      const cartScreen = new CartScreen();
      await cartScreen.proceedToCheckout();

      const infoScreen = new CheckoutInfoScreen();
      await infoScreen.submitCustomerInfo(VALID_CUSTOMER);
    });

    const overviewScreen = new CheckoutOverviewScreen();
    await allureStep('Reconcile subtotal, 8% tax, and total before finishing order', async () => {
      const actualSummary = await overviewScreen.getOrderSummary();
      const expectedSummary = calculateExpectedTotals([
        PRODUCTS.backpack.price,
        PRODUCTS.onesie.price,
      ]);
      expect(actualSummary).toEqual(expectedSummary);
      await overviewScreen.finishOrder();
    });

    const completeScreen = new CheckoutCompleteScreen();
    await allureStep('Confirm order completion and return to empty catalog', async () => {
      expect(await completeScreen.isOrderConfirmed()).toBe(true);
      await attachScreenEvidence('Order confirmation screen');

      await completeScreen.backHome();
      await catalogScreen.waitUntilLoaded();
      expect(await catalogScreen.header.getCartItemCount()).toBe(0);
    });
  });
});
