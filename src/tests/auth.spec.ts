import { expect } from '@wdio/globals';
import {
  LOGIN_ERRORS,
  getInvalidCredentials,
  getLockedOutCredentials,
  getStandardCredentials,
} from '../data/users.js';
import { CatalogScreen } from '../screens/CatalogScreen.js';
import { resetToLoginScreen } from './helpers/appState.js';

describe('Authentication lifecycle', () => {
  it('@smoke logs in with standard user credentials and lands on catalog', async () => {
    const loginScreen = await resetToLoginScreen();
    await loginScreen.login(getStandardCredentials());

    const catalogScreen = new CatalogScreen();
    await catalogScreen.waitUntilLoaded();
    expect(await catalogScreen.isDisplayed(catalogScreen.rootSelector)).toBe(true);
  });

  it('shows locked-out error banner for locked user account', async () => {
    const loginScreen = await resetToLoginScreen();
    await loginScreen.login(getLockedOutCredentials());

    expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.lockedOut);
  });

  it('rejects unrecognized username and password combinations', async () => {
    const loginScreen = await resetToLoginScreen();
    await loginScreen.login(getInvalidCredentials());

    expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.invalidCredentials);
  });

  it('validates missing username and missing password sequentially', async () => {
    const loginScreen = await resetToLoginScreen();
    await loginScreen.tapLoginWithoutInput();
    expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.usernameRequired);

    await loginScreen.login({
      username: getStandardCredentials().username,
      password: '',
    });
    expect(await loginScreen.getErrorMessage()).toBe(LOGIN_ERRORS.passwordRequired);
  });

  it('logs out through the navigation drawer and returns to login', async () => {
    const loginScreen = await resetToLoginScreen();
    await loginScreen.login(getStandardCredentials());

    const catalogScreen = new CatalogScreen();
    await catalogScreen.waitUntilLoaded();
    await catalogScreen.header.logout();

    await loginScreen.waitUntilLoaded();
    expect(await loginScreen.isDisplayed(loginScreen.rootSelector)).toBe(true);
  });
});
