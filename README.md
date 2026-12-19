# Appium 2 + WebdriverIO Mobile QA Portfolio

[![Android Appium CI](https://github.com/emreylmzr/appium-android-qa-portfolio/actions/workflows/android-ci.yml/badge.svg)](https://github.com/emreylmzr/appium-android-qa-portfolio/actions/workflows/android-ci.yml)
[![Allure Report](https://img.shields.io/badge/Allure_Report-GitHub_Pages-brightgreen)](https://emreylmzr.github.io/appium-android-qa-portfolio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

End-to-end Android test automation framework targeting the [Sauce Labs Swag Labs Mobile Sample App](https://github.com/saucelabs/sample-app-mobile) (`v2.2.1`), built with **Appium 2 (UiAutomator2)**, **WebdriverIO v9**, **TypeScript**, **Mocha**, **Node Test Runner**, and **Allure Reporting**.

## Architecture & Key Design Choices

- **Screen Object Model (`src/screens/`)**: `BaseScreen` encapsulates explicit UiAutomator2 waits, soft-keyboard dismissal, React Native wrapper text extraction, and W3C `mobile: scrollGesture` / `mobile: swipeGesture` helpers — with zero static `pause()` calls (enforced by ESLint).
- **Verified Locator Strategy**: Selectors use React Native `~test-*` accessibility IDs paired with UiAutomator2 `UiSelector` expressions (`text`, `textStartsWith`) where native controls omit test IDs (for example `ModalSelector` options and checkout summary totals).
- **Session Isolation (`src/tests/helpers/appState.ts`)**: Resets cart and session state between tests via the app drawer (`RESET APP STATE` -> `LOGOUT`) with `terminateApp` + `MainActivity` relaunch fallback, avoiding slow session recreations and splash-screen races.
- **Typed Test Data (`src/data/`)**: Centralizes user personas, catalog products, sort comparators, and 8% checkout tax math without hardcoding credentials in source control.
- **Fast Unit Gate (`src/tests/unit/`)**: Verifies tax/total rounding, USD label parsing, catalog comparators, and UiAutomator2 capabilities in milliseconds via `node:test` before booting an emulator.
- **3-Stage CI/CD (`.github/workflows/android-ci.yml`)**: Runs static quality gates + unit tests (`tsc --noEmit` + `eslint --max-warnings=0` + `npm run test:unit`), executes E2E specs on a KVM-accelerated Android Emulator (`reactivecircus/android-emulator-runner@v2`, API 34), and publishes the Allure HTML report (with environment metadata, CI executors, historical trends, step breadcrumbs, and screen evidence) to GitHub Pages.

## Test Coverage (`src/tests/`)

| Spec | Coverage |
| --- | --- |
| [domain-helpers.test.ts](src/tests/unit/domain-helpers.test.ts) | Unit checks for 8% tax/total rounding, USD parsing, sort comparators, and W3C Android capabilities |
| [auth.spec.ts](src/tests/auth.spec.ts) | `@smoke` Standard login, locked-out user rejection, invalid credentials, sequential empty-field validation, and drawer logout |
| [catalog-and-details.spec.ts](src/tests/catalog-and-details.spec.ts) | `@smoke` Full 6-item catalog scan across scrolls, grid/list layout toggle, all 4 sort orders (`A-Z`, `Z-A`, `low-high`, `high-low`), detail screen check, and hardware Back (`driver.back()`) |
| [cart-and-gestures.spec.ts](src/tests/cart-and-gestures.spec.ts) | `@smoke` Android scroll gesture to below-the-fold items, header cart badge sync, multi-screen add-to-cart, OS background/foreground persistence, in-cart removal, and `CONTINUE SHOPPING` |
| [checkout.spec.ts](src/tests/checkout.spec.ts) | `@smoke` Required customer field validation (`First Name`, `Last Name`, `Postal Code`), 8% tax/total reconciliation, and complete order confirmation (`BACK HOME` state reset) |

## Repository Layout

```text
appium-android-qa-portfolio/
├── .github/workflows/android-ci.yml   # Static/unit gate + KVM Android Emulator CI & Pages CD
├── apps/
│   └── Android.SauceLabs.Mobile.Sample.app.2.2.1.apk
├── docs/
│   ├── TEST_STRATEGY.md               # Test pyramid & Android flake-prevention design
│   ├── RTM_MATRIX.md                  # Requirements traceability matrix (RTM-01 .. RTM-14)
│   └── KNOWN_FINDINGS.md              # APK-verified quirks & locator findings (v2.2.1)
├── src/
│   ├── config/                        # Env loader & W3C Android capabilities
│   ├── data/                          # Personas, catalog expectations & checkout math
│   ├── screens/                       # BaseScreen, HeaderComponent & 6 Screen Objects
│   └── tests/                         # Mocha E2E suites, unit tests & app-state helpers
├── .editorconfig
├── .env.example
├── .gitignore
├── eslint.config.mjs                  # TypeScript + no-static-sleep lint rules
├── LICENSE
├── package.json
├── tsconfig.json
└── wdio.conf.ts
```

## Documentation

- [Test Strategy](docs/TEST_STRATEGY.md) — Test pyramid, `SplashActivity -> MainActivity` handoff, scoped scroll strategy, and CI stability choices.
- [Requirements Traceability Matrix](docs/RTM_MATRIX.md) — Mapping of `RTM-01` through `RTM-14` across unit and Android UiAutomator2 specs.
- [Known APK Findings](docs/KNOWN_FINDINGS.md) — Documented `v2.2.1` behaviors verified directly against the APK and emulator runs.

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
3. Run static typecheck, ESLint, and unit tests:
   ```bash
   npm run check
   npm run test:unit
   ```
4. Boot an Android emulator (`adb devices` shows `device`), then execute tests:
   ```bash
   npm test
   npm run test:smoke
   npm run report
   ```

## CI/CD Setup & Live Allure Report

1. Add `SWAGLABS_TEST_PASSWORD` under **Settings -> Secrets and variables -> Actions** so `android-e2e` runs on pushes, pull requests, and `workflow_dispatch`.
2. In **Settings -> Pages**, set **Build and deployment -> Source** to **GitHub Actions** so `deploy-report` publishes the Allure HTML report after green runs on `main` / `master`.

Static typechecking, linting, unit tests, and APK verification always run in `static-checks`.

## License

Released under the [MIT License](LICENSE).
