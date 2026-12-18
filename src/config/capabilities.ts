import { env } from './env.js';

export function buildAndroidCapabilities(): WebdriverIO.Capabilities {
  const androidCapabilities: WebdriverIO.Capabilities = {
    platformName: 'Android',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': env.deviceName,
    'appium:app': env.appPath,
    'appium:appPackage': env.appPackage,
    'appium:appActivity': env.appActivity,
    // Keep UiAutomator2 attached through SplashActivity -> MainActivity transition.
    'appium:appWaitActivity': env.appWaitActivity,
    'appium:appWaitDuration': 30_000,
    'appium:autoGrantPermissions': true,
    // Sample APK is already signed; skip host-side apksigner verification on session start.
    'appium:noSign': true,
    'appium:noReset': false,
    'appium:fullReset': false,
    'appium:newCommandTimeout': env.newCommandTimeoutSec,
    'appium:adbExecTimeout': env.adbExecTimeoutMs,
    'appium:uiautomator2ServerLaunchTimeout': 60_000,
    'appium:uiautomator2ServerInstallTimeout': 60_000,
    'appium:disableWindowAnimation': true,
  };

  // Only pin OS version or UDID when explicitly configured so local devices aren't rejected.
  if (env.platformVersion) {
    androidCapabilities['appium:platformVersion'] = env.platformVersion;
  }
  if (env.udid) {
    androidCapabilities['appium:udid'] = env.udid;
  }

  return androidCapabilities;
}
