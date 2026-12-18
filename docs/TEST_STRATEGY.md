# Test Strategy — Swag Labs Android QA Suite

## 1. Purpose & Scope
This portfolio repository validates the Sauce Labs Swag Labs Mobile Sample Android application (`v2.2.1`, `com.swaglabsmobileapp`) across fast unit checks, smoke/auth workflows, catalog sorting, native Android scroll gestures, OS lifecycle transitions (`KEYCODE_BACK`, background/foreground), and end-to-end checkout reconciliation.

## 2. Test Pyramid & Layer Ownership

| Layer | Location | Execution Speed | Scope |
|---|---|---|---|
| Unit | `src/tests/unit/` | Milliseconds | 8% tax/total rounding, USD label parsing, catalog sorting comparator, W3C capabilities contract |
| Auth & Session | `src/tests/auth.spec.ts` | Seconds | Standard login (`@smoke`), locked-out rejection, invalid credential rejection, empty field validation, drawer logout |
| Catalog & Details | `src/tests/catalog-and-details.spec.ts` | Seconds | Full 6-item inventory scan, grid/list layout toggle, 4 sort modes, product detail verification, Android hardware back (`driver.back()`) |
| Gestures & Cart | `src/tests/cart-and-gestures.spec.ts` | Seconds | Below-the-fold scroll gesture add/remove, header cart badge sync, background/foreground state preservation, in-cart removal & `CONTINUE SHOPPING` |
| Checkout E2E | `src/tests/checkout.spec.ts` | Seconds | Step-1 required customer field boundaries, order summary 8% tax reconciliation, order completion & cart reset |

## 3. Android Architecture & Flake-Prevention Decisions
- **Splash Handoff (`appWaitActivity`)**: The APK launches into `SplashActivity` before mounting React Native inside `MainActivity`. Waiting explicitly on `com.swaglabsmobileapp.MainActivity` avoids interacting with splash screens prematurely.
- **Scoped `ScrollView` Gestures**: Calling `mobile: scrollGesture` with the active screen's `ScrollView` `elementId` prevents coordinate scrolls from landing on static footers or clipping card text across scroll boundaries.
- **Protocol-Level Disappear Checks**: `BaseScreen.waitForDisappear()` uses `findElements` paired with `driver.isElementDisplayed(elementId)` so dismissed native Android dialogs (`ModalSelector`) do not enter WebdriverIO stale-element retry loops.
- **Fast In-App State Reset**: Between tests in a spec worker, `resetToLoginScreen()` prefers drawer `RESET APP STATE` -> `LOGOUT` over repeated `force-stop` cold starts, cutting runtime and eliminating splash ANR races.
- **Linux CI Stability**: `autoXvfb: false` prevents `@wdio/xvfb` from wrapping Appium workers in `xvfb-run` and breaking Node IPC on `ubuntu-latest`.

## 4. Environment & Secret Management
Runtime configuration loads from `.env` (gitignored) locally and GitHub Actions Secrets (`SWAGLABS_TEST_PASSWORD`) in CI via `src/config/env.ts`. Source files store zero plaintext credentials.
