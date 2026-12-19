import { expect } from '@wdio/globals';
import {
  LOGIN_ERRORS,
  getInvalidCredentials,
  getLockedOutCredentials,
  getStandardCredentials,
} from '../data/users.js';
import { CatalogScreen } from '../screens/CatalogScreen.js';
import { allureStep, attachScreenEvidence, tagBehavior } from './helpers/allure.js';
import { resetToLoginScreen } from './helpers/appState.js';

const FEATURE = 'Authentication';

describe('Authentication lifecycle', () => {
  it('@smoke logs in with standard user credentials and lands on catalog', async () => {
    tagBehavior(FEATURE, 'Standard login', 'blocker');

    const loginScreen = await allureStep('Reset app to login screen', () => resetToLoginScreen());
    await allureStep('Submit standard user credentials', () =>
      loginScreen.login(getStandardCredentials()),
    );

    const catalogScreen = new CatalogScreen();
    await allureStep('Verify catalog screen is displayed', async () => {
      await catalogScreen.waitUntilLoaded();
      expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
    });
    await attachScreenEvidence('Catalog after standard login');
  });

  it('shows locked-out error banner for locked user account', async () => {
    tagBehavior(FEATURE, 'Locked-out user rejection', 'critical');

    const loginScreen = await allureStep('Reset app to login screen', () => resetToLoginScreen());
    await allureStep('Attempt login with locked user account', () =>
      loginScreen.login(getLockedOutCredentials()),
    );

    await allureStep('Verify locked-out error banner', async () => {
      expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.lockedOut);
    });
    await attachScreenEvidence('Locked-out validation banner');
  });

  it('rejects unrecognized username and password combinations', async () => {
    tagBehavior(FEATURE, 'Invalid credentials rejection', 'normal');

    const loginScreen = await allureStep('Reset app to login screen', () => resetToLoginScreen());
    await allureStep('Submit invalid credentials', () =>
      loginScreen.login(getInvalidCredentials()),
    );

    await allureStep('Verify invalid credentials banner', async () => {
      expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.invalidCredentials);
    });
  });

  it('validates missing username and missing password sequentially', async () => {
    tagBehavior(FEATURE, 'Required login field validation', 'normal');

    const loginScreen = await allureStep('Reset app to login screen', () => resetToLoginScreen());

    await allureStep('Submit empty form and verify username validation', async () => {
      await loginScreen.tapLoginWithoutInput();
      expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.usernameRequired);
    });

    await allureStep('Submit username without password and verify validation', async () => {
      await loginScreen.login({
        username: getStandardCredentials().username,
        password: '',
      });
      expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.passwordRequired);
    });
  });

  it('logs out through the navigation drawer and returns to login', async () => {
    tagBehavior(FEATURE, 'Drawer logout', 'critical');

    const loginScreen = await allureStep('Reset app and log in as standard user', async () => {
      const screen = await resetToLoginScreen();
      await screen.login(getStandardCredentials());
      return screen;
    });

    const catalogScreen = new CatalogScreen();
    await allureStep('Open drawer and log out back to login screen', async () => {
      await catalogScreen.waitUntilLoaded();
      await catalogScreen.header.logout();
      await loginScreen.waitUntilLoaded();
      expect(await loginScreen.isDisplayed(loginScreen.rootSelector)).toBe(true);
    });
  });
});
