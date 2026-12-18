import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildAndroidCapabilities } from '../../config/capabilities.js';
import { ALL_PRODUCTS, parseUsdAmount, sortCatalog } from '../../data/catalog.js';
import { calculateExpectedTotals } from '../../data/checkout.js';

describe('Order totals and currency parsing', () => {
  it('calculates subtotal, 8% sales tax, and rounded total across multiple items', () => {
    const totals = calculateExpectedTotals([29.99, 7.99]);
    assert.deepEqual(totals, {
      subtotal: 37.98,
      tax: 3.04,
      total: 41.02,
    });
  });

  it('handles single-item and empty-cart totals cleanly', () => {
    assert.deepEqual(calculateExpectedTotals([]), {
      subtotal: 0,
      tax: 0,
      total: 0,
    });
    assert.deepEqual(calculateExpectedTotals([9.99]), {
      subtotal: 9.99,
      tax: 0.8,
      total: 10.79,
    });
  });

  it('parses USD prices from Appium label text and rejects non-currency text', () => {
    assert.equal(parseUsdAmount('$29.99'), 29.99);
    assert.equal(parseUsdAmount('Item total: $37.98'), 37.98);
    assert.equal(parseUsdAmount('Tax: $3.04'), 3.04);
    assert.throws(() => parseUsdAmount('FREE PONY EXPRESS DELIVERY!'));
  });
});

describe('Catalog sorting comparator', () => {
  it('sorts names ascending and descending without mutating the source list', () => {
    const asc = sortCatalog(ALL_PRODUCTS, 'az');
    const desc = sortCatalog(ALL_PRODUCTS, 'za');

    assert.equal(asc[0].name, 'Sauce Labs Backpack');
    assert.equal(asc[asc.length - 1].name, 'Test.allTheThings() T-Shirt (Red)');
    assert.deepEqual(
      desc.map((item) => item.name),
      [...asc].reverse().map((item) => item.name),
    );
    assert.equal(ALL_PRODUCTS.length, 6);
  });

  it('orders prices monotonically for low-to-high and high-to-low sorts', () => {
    const lohiPrices = sortCatalog(ALL_PRODUCTS, 'lohi').map((item) => item.price);
    const hiloPrices = sortCatalog(ALL_PRODUCTS, 'hilo').map((item) => item.price);

    assert.deepEqual(lohiPrices, [7.99, 9.99, 15.99, 15.99, 29.99, 49.99]);
    assert.deepEqual(hiloPrices, [49.99, 29.99, 15.99, 15.99, 9.99, 7.99]);
  });
});

describe('Android capabilities builder', () => {
  it('configures UiAutomator2 with MainActivity transition wait and pre-signed APK flag', () => {
    const caps = buildAndroidCapabilities();

    assert.equal(caps.platformName, 'Android');
    assert.equal(caps['appium:automationName'], 'UiAutomator2');
    assert.equal(caps['appium:appPackage'], 'com.swaglabsmobileapp');
    assert.equal(caps['appium:appActivity'], 'com.swaglabsmobileapp.SplashActivity');
    assert.equal(caps['appium:appWaitActivity'], 'com.swaglabsmobileapp.MainActivity');
    assert.equal(caps['appium:noSign'], true);
  });
});
