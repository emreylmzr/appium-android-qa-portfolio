# Requirements Traceability Matrix (RTM)

| Req ID | Feature / Risk Area | Test Spec & Location | Layer | Coverage Scope |
|---|---|---|---|---|
| `RTM-01` | 8% tax rounding, USD price parsing & capabilities builder | `src/tests/unit/domain-helpers.test.ts` | Unit | Node `--test` |
| `RTM-02` | Standard user login (`@smoke`) | `src/tests/auth.spec.ts` | Smoke / Auth | Android UiAutomator2 |
| `RTM-03` | Locked-out user & invalid credential rejection | `src/tests/auth.spec.ts` | Negative / Auth | Android UiAutomator2 |
| `RTM-04` | Sequential missing Username / Password validation | `src/tests/auth.spec.ts` | Negative / BVA | Android UiAutomator2 |
| `RTM-05` | Navigation drawer logout returns cleanly to Login | `src/tests/auth.spec.ts` | Session / Auth | Android UiAutomator2 |
| `RTM-06` | Full 6-item catalog scan & Grid/List view toggle | `src/tests/catalog-and-details.spec.ts` | Smoke / UI | Android UiAutomator2 |
| `RTM-07` | Catalog sorting (`A-Z`, `Z-A`, `Low-High`, `High-Low`) | `src/tests/catalog-and-details.spec.ts` | Functional E2E | Android UiAutomator2 |
| `RTM-08` | Product detail fields (`title`, `desc`, `price`) & back controls | `src/tests/catalog-and-details.spec.ts` | Functional / Navigation | Android UiAutomator2 |
| `RTM-09` | Android `KEYCODE_BACK` navigation from details returns to catalog | `src/tests/catalog-and-details.spec.ts` | Mobile Lifecycle | Android UiAutomator2 |
| `RTM-10` | Below-the-fold `mobile: scrollGesture` add/remove & badge sync | `src/tests/cart-and-gestures.spec.ts` | Gestures / State | Android UiAutomator2 |
| `RTM-11` | Cart removal, multi-screen cart sync & `CONTINUE SHOPPING` | `src/tests/cart-and-gestures.spec.ts` | Functional E2E | Android UiAutomator2 |
| `RTM-12` | Cart state persistence across Android background/foreground | `src/tests/cart-and-gestures.spec.ts` | Mobile Lifecycle | Android UiAutomator2 |
| `RTM-13` | Checkout Step 1 sequential required field validation | `src/tests/checkout.spec.ts` | Negative / BVA | Android UiAutomator2 |
| `RTM-14` | Full E2E order checkout, 8% tax reconciliation & post-order cart reset | `src/tests/checkout.spec.ts` | Smoke / E2E | Android UiAutomator2 |
