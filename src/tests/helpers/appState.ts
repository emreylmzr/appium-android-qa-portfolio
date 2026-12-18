import { driver } from '@wdio/globals';
import { env } from '../../config/env.js';
import { getStandardCredentials } from '../../data/users.js';
import { CatalogScreen } from '../../screens/CatalogScreen.js';
import { HeaderComponent } from '../../screens/HeaderComponent.js';
import { LoginScreen } from '../../screens/LoginScreen.js';

export async function resetToLoginScreen(): Promise<LoginScreen> {
  const loginScreen = new LoginScreen();
  const header = new HeaderComponent();
  let screenState: 'login' | 'authenticated' | null = null;

  // Wait until either Login or an authenticated screen (drawer menu present) settles after splash.
  await driver
    .waitUntil(
      async () => {
        if (await loginScreen.isVisibleNow(loginScreen.rootSelector)) {
          screenState = 'login';
          return true;
        }
        if (await header.isVisibleNow(header.rootSelector)) {
          screenState = 'authenticated';
          return true;
        }
        return false;
      },
      { timeout: 15_000, interval: 250 },
    )
    .catch(() => {
      screenState = null;
    });

  if (screenState === 'login') {
    return loginScreen;
  }

  if (screenState === 'authenticated') {
    // Clearing cart and logging out in-app avoids cold SplashActivity restarts between specs.
    await header.resetAppState();
    await header.logout();
    await loginScreen.waitUntilLoaded();
    return loginScreen;
  }

  await driver.execute('mobile: startActivity', {
    component: `${env.appPackage}/${env.appMainActivity}`,
    stop: true,
    wait: true,
  });
  await loginScreen.waitUntilLoaded(30_000);
  return loginScreen;
}

export async function loginAsStandardUser(): Promise<CatalogScreen> {
  const loginScreen = await resetToLoginScreen();
  await loginScreen.login(getStandardCredentials());

  const catalogScreen = new CatalogScreen();
  await catalogScreen.waitUntilLoaded();
  return catalogScreen;
}
