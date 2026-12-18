import { $, $$, driver } from '@wdio/globals';
import { env } from '../config/env.js';

export type GestureDirection = 'up' | 'down' | 'left' | 'right';

export abstract class BaseScreen {
  abstract readonly rootSelector: string;

  async waitUntilLoaded(timeoutMs = env.waitForTimeoutMs): Promise<void> {
    await $(this.rootSelector).waitForDisplayed({
      timeout: timeoutMs,
      timeoutMsg: `Timed out waiting for screen root selector: ${this.rootSelector}`,
    });
  }

  async isVisibleNow(selector: string): Promise<boolean> {
    const matches = await $$(selector).getElements();
    if (matches.length === 0) {
      return false;
    }
    try {
      return await driver.isElementDisplayed(matches[0].elementId);
    } catch {
      return false;
    }
  }

  async isDisplayed(selector: string, timeoutMs = 1_500): Promise<boolean> {
    try {
      const element = await $(selector);
      await element.waitForDisplayed({ timeout: timeoutMs });
      return true;
    } catch {
      return false;
    }
  }

  async tap(selector: string): Promise<void> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout: env.waitForTimeoutMs });
    await element.click();
  }

  async typeText(selector: string, value: string): Promise<void> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout: env.waitForTimeoutMs });
    await element.clearValue();
    if (value.length > 0) {
      await element.setValue(value);
    }
    // Dismiss Android IME so primary CTA buttons remain clickable below the form.
    if (await driver.isKeyboardShown()) {
      await driver.hideKeyboard();
    }
  }

  async getText(selector: string): Promise<string> {
    const element = await $(selector);
    await element.waitForDisplayed({ timeout: env.waitForTimeoutMs });
    return (await element.getText()).trim();
  }

  async getChildTexts(containerSelector: string): Promise<string[]> {
    const container = await $(containerSelector);
    await container.waitForDisplayed({ timeout: env.waitForTimeoutMs });
    // React Native wraps alerts, badges, and detail blocks inside accessible ViewGroups around plain TextViews.
    const labels = await container.$$('.//android.widget.TextView').getElements();
    const values: string[] = [];
    for (const label of labels) {
      values.push((await label.getText()).trim());
    }
    return values.filter(Boolean);
  }

  async getChildText(containerSelector: string): Promise<string> {
    const values = await this.getChildTexts(containerSelector);
    return values[0] ?? '';
  }

  async waitForDisappear(selector: string, timeoutMs = env.waitForTimeoutMs): Promise<void> {
    await driver.waitUntil(
      async () => {
        const matches = await $$(selector).getElements();
        if (matches.length === 0) {
          return true;
        }
        try {
          // Use direct protocol check so unmounting Android dialogs never trigger element auto-retries.
          return !(await driver.isElementDisplayed(matches[0].elementId));
        } catch {
          return true;
        }
      },
      {
        timeout: timeoutMs,
        interval: 250,
        timeoutMsg: `Expected element to disappear: ${selector}`,
      },
    );
  }

  async scrollGesture(direction: 'down' | 'up', percent = 0.75): Promise<boolean> {
    const container = await $(this.rootSelector);
    if (await container.isDisplayed()) {
      // Targeting the screen's ScrollView elementId avoids bounding-box misses over footers/cards.
      const canScrollMore = await driver.execute('mobile: scrollGesture', {
        elementId: container.elementId,
        direction,
        percent,
      });
      return Boolean(canScrollMore);
    }

    const { width, height } = await driver.getWindowSize();
    const canScrollMore = await driver.execute('mobile: scrollGesture', {
      left: Math.round(width * 0.1),
      top: Math.round(height * 0.22),
      width: Math.round(width * 0.8),
      height: Math.round(height * 0.6),
      direction,
      percent,
    });
    return Boolean(canScrollMore);
  }

  async swipeGesture(direction: GestureDirection, percent = 0.7): Promise<void> {
    const { width, height } = await driver.getWindowSize();
    await driver.execute('mobile: swipeGesture', {
      left: Math.round(width * 0.1),
      top: Math.round(height * 0.22),
      width: Math.round(width * 0.8),
      height: Math.round(height * 0.6),
      direction,
      percent,
    });
  }

  async scrollUntilVisible(
    selector: string,
    maxScrolls = 6,
    direction: 'down' | 'up' = 'down',
  ): Promise<void> {
    for (let attempt = 0; attempt < maxScrolls; attempt += 1) {
      if (await this.isVisibleNow(selector)) {
        return;
      }
      const canScrollMore = await this.scrollGesture(direction);
      if (!canScrollMore) {
        break;
      }
    }

    await $(selector).waitForDisplayed({
      timeout: env.waitForTimeoutMs,
      timeoutMsg: `Element not visible after ${maxScrolls} "${direction}" scroll gestures: ${selector}`,
    });
  }

  async scrollToTop(maxScrolls = 4): Promise<void> {
    for (let attempt = 0; attempt < maxScrolls; attempt += 1) {
      const canScrollMore = await this.scrollGesture('up', 0.85);
      if (!canScrollMore) {
        break;
      }
    }
  }
}
