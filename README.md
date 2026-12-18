# Appium 2 + WebdriverIO Mobile QA Portfolio

End-to-end Android test automation framework targeting the [Sauce Labs Swag Labs Mobile Sample App](https://github.com/saucelabs/sample-app-mobile) (`v2.2.1`), built with **Appium 2 (UiAutomator2)**, **WebdriverIO v9**, **TypeScript**, **Mocha**, and **Allure Reporting**.

## Architecture & Key Design Choices

- **Screen Object Model (`src/screens/`)**: `BaseScreen` encapsulates explicit UiAutomator2 waits, soft-keyboard dismissal, React Native wrapper text extraction, and W3C `mobile: scrollGesture` / `mobile: swipeGesture` helpers — with zero static `pause()` calls (enforced by ESLint).
- **Verified Locator Strategy**: Selectors use React Native `~test-*` accessibility IDs paired with UiAutomator2 `UiSelector` expressions (`text`, `textStartsWith`) where native controls omit test IDs (for example `ModalSelector` options and checkout summary totals).
- **Session Isolation (`src/tests/helpers/appState.ts`)**: Resets cart and session state between tests via the app drawer (`RESET APP STATE` -> `LOGOUT`) with `terminateApp` + `MainActivity` relaunch fallback, avoiding slow session recreations and splash-screen races.
- **Typed Test Data (`src/data/`)**: Centralizes user personas, catalog products, sort comparators, and 8% checkout tax math without hardcoding credentials in source control.
- **CI/CD Ready (`.github/workflows/android-ci.yml`)**: Runs static quality gates (`tsc --noEmit` + `eslint --max-warnings=0`) and boots a KVM-accelerated Android Emulator (`reactivecircus/android-emulator-runner@v2`, API 34) with Appium 2 + Allure HTML report artifacts.

## Test Coverage (`src/tests/`)

| Spec | Coverage |
| --- | --- |
| [auth.spec.ts](src/tests/auth.spec.ts) | `@smoke` Standard login, locked-out user rejection, invalid credentials, sequential empty-field validation, and drawer logout |
| [catalog-and-details.spec.ts](src/tests/catalog-and-details.spec.ts) | `@smoke` Full 6-item catalog scan across scrolls, grid/list layout toggle, all 4 sort orders (`A-Z`, `Z-A`, `low-high`, `high-low`), and detail screen verification |
| [cart-and-gestures.spec.ts](src/tests/cart-and-gestures.spec.ts) | `@smoke` Android scroll gesture to below-the-fold items, header cart badge sync, multi-screen add-to-cart, in-cart item removal, and `CONTINUE SHOPPING` |
| [checkout.spec.ts](src/tests/checkout.spec.ts) | `@smoke` Required customer field validation (`First Name`, `Last Name`, `Postal Code`), 8% tax/total reconciliation, and complete order confirmation (`BACK HOME` state reset) |

## Repository Layout

```text
appium-android-qa-portfolio/
├── .github/workflows/android-ci.yml   # Static checks + KVM Android Emulator CI & Allure artifacts
├── apps/
│   └── Android.SauceLabs.Mobile.Sample.app.2.2.1.apk
├── src/
│   ├── config/                        # Env loader & W3C Android capabilities
│   ├── data/                          # Personas, catalog expectations & checkout math
│   ├── screens/                       # BaseScreen, HeaderComponent & 6 Screen Objects
│   └── tests/                         # Mocha suites & app-state reset helpers
├── .editorconfig
├── .env.example
├── .gitignore
├── eslint.config.mjs                  # TypeScript + no-static-sleep lint rules
├── package.json
├── tsconfig.json
└── wdio.conf.ts
```

## Local Prerequisites

- **Node.js** 20+ (22 LTS recommended)
- **Java JDK** 17 (required for Android SDK tooling and generating Allure HTML reports)
- **Android SDK** (`ANDROID_HOME` configured, `platform-tools` on `PATH`, and a booted emulator or USB device visible in `adb devices`)

## Setup & Execution

1. Install dependencies and UiAutomator2 driver:
   ```bash
   npm install
   npm run appium:setup
   ```
2. Configure `.env`:
   ```bash
   cp .env.example .env
   ```
   Set `SWAGLABS_TEST_PASSWORD` in `.env` using the demo password displayed on the Swag Labs mobile login screen.
3. Run static typecheck and ESLint checks:
   ```bash
   npm run check
   ```
4. Boot an Android emulator (`adb devices` shows `device`), then execute tests:
   ```bash
   npm test
   npm run test:smoke
   npm run report
   ```

## CI/CD Setup

Add `SWAGLABS_TEST_PASSWORD` under **Settings -> Secrets and variables -> Actions** so the `android-e2e` job in [android-ci.yml](.github/workflows/android-ci.yml) runs on push, pull requests, and manual `workflow_dispatch`. Static typechecking, linting, and APK checks always run in `static-checks`.
