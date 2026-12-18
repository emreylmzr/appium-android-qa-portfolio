import 'dotenv/config';
import path from 'node:path';

function parsePositiveInt(rawValue: string | undefined, fallback: number): number {
  if (!rawValue) return fallback;
  const parsed = Number.parseInt(rawValue, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  ci: process.env.CI === 'true',
  appPath: path.resolve(
    process.cwd(),
    process.env.APK_PATH?.trim() || 'apps/Android.SauceLabs.Mobile.Sample.app.2.2.1.apk',
  ),
  appPackage: 'com.swaglabsmobileapp',
  // Sample app launches into SplashActivity; wait explicitly until MainActivity takes focus.
  appActivity: 'com.swaglabsmobileapp.SplashActivity',
  appMainActivity: 'com.swaglabsmobileapp.MainActivity',
  appWaitActivity: 'com.swaglabsmobileapp.MainActivity',
  deviceName: process.env.ANDROID_DEVICE_NAME?.trim() || 'Android Emulator',
  platformVersion: process.env.ANDROID_PLATFORM_VERSION?.trim() || '',
  udid: process.env.ANDROID_UDID?.trim() || '',
  appiumHost: process.env.APPIUM_HOST?.trim() || '127.0.0.1',
  appiumPort: parsePositiveInt(process.env.APPIUM_PORT, 4723),
  useExternalAppium: process.env.USE_EXTERNAL_APPIUM === 'true',
  waitForTimeoutMs: parsePositiveInt(process.env.WAITFOR_TIMEOUT_MS, 15_000),
  adbExecTimeoutMs: parsePositiveInt(process.env.ADB_EXEC_TIMEOUT_MS, 60_000),
  newCommandTimeoutSec: parsePositiveInt(process.env.NEW_COMMAND_TIMEOUT_SEC, 180),
  standardUser: process.env.SWAGLABS_STANDARD_USER?.trim() || 'standard_user',
  lockedUser: process.env.SWAGLABS_LOCKED_USER?.trim() || 'locked_out_user',
  testPassword: process.env.SWAGLABS_TEST_PASSWORD?.trim() || '',
} as const;

export function requireTestPassword(): string {
  if (!env.testPassword) {
    throw new Error(
      'SWAGLABS_TEST_PASSWORD is not set. Add it to your .env file (see .env.example) or CI secrets.',
    );
  }
  return env.testPassword;
}
