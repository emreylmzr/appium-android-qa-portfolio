import fs from 'node:fs/promises';
import path from 'node:path';
import allure from '@wdio/allure-reporter';
import type {} from '@wdio/types';
import { driver } from '@wdio/globals';
import { buildAndroidCapabilities } from './src/config/capabilities.js';
import { env } from './src/config/env.js';

const screenshotDir = path.resolve(process.cwd(), 'screenshots');

export const config: WebdriverIO.Config = {
  runner: 'local',
  // Appium drives the Android emulator directly; xvfb-run breaks worker IPC on Linux CI.
  autoXvfb: false,
  hostname: env.appiumHost,
  port: env.appiumPort,
  path: '/',

  specs: ['./src/tests/**/*.spec.ts'],
  exclude: [],
  maxInstances: 1,
  capabilities: [buildAndroidCapabilities()],

  // Keep CI logs focused on spec reporter results instead of verbose HTTP payloads.
  logLevel: 'warn',
  bail: 0,
  waitforTimeout: env.waitForTimeoutMs,
  connectionRetryTimeout: 120_000,
  connectionRetryCount: 3,

  // CI launches Appium prior to booting the emulator to avoid port/process contention.
  services: env.useExternalAppium
    ? []
    : [
        [
          'appium',
          {
            args: {
              address: env.appiumHost,
              port: env.appiumPort,
              relaxedSecurity: true,
            },
            logPath: './logs',
          },
        ],
      ],

  framework: 'mocha',
  mochaOpts: {
    ui: 'bdd',
    timeout: 240_000,
    retries: env.ci ? 1 : 0,
  },

  reporters: [
    'spec',
    [
      'allure',
      {
        outputDir: 'allure-results',
        disableWebdriverStepsReporting: true,
        // Screenshots are attached explicitly on failures and proof checkpoints to avoid duplicates.
        disableWebdriverScreenshotsReporting: true,
        reportedEnvironmentVars: {
          Platform: 'Android',
          Automation: 'Appium 2 (UiAutomator2)',
          'Target APK': `${env.appPackage} (v2.2.1)`,
          Device: env.deviceName,
          'OS Target': env.ci
            ? 'Android 14 (API 34 Emulator)'
            : (env.platformVersion || 'Local Emulator'),
          'Node.js': process.version,
          CI: String(env.ci),
        },
      },
    ],
  ],

  async afterTest(test, _context, { passed }) {
    if (passed) return;

    try {
      const pngBase64 = await driver.takeScreenshot();
      const buffer = Buffer.from(pngBase64, 'base64');
      allure.addAttachment('Failure screenshot', buffer, 'image/png');

      const safeName = `${test.parent}-${test.title}`.replace(/[^a-zA-Z0-9_-]+/g, '_');
      await fs.mkdir(screenshotDir, { recursive: true });
      await fs.writeFile(
        path.join(screenshotDir, `${safeName}-${Date.now()}.png`),
        buffer,
      );
    } catch {
      // Ignore screenshot errors if the session was already torn down by a driver crash.
    }
  },
};
