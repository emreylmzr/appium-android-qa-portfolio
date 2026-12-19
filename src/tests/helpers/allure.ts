import allure from '@wdio/allure-reporter';
import { driver } from '@wdio/globals';

export type AllureSeverity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

export async function allureStep<T>(title: string, action: () => Promise<T>): Promise<T> {
  return allure.step(title, action);
}

export function tagBehavior(feature: string, story: string, severity: AllureSeverity = 'normal'): void {
  allure.addFeature(feature);
  allure.addStory(story);
  allure.addSeverity(severity);
}

export async function attachScreenEvidence(label: string): Promise<void> {
  try {
    const pngBase64 = await driver.takeScreenshot();
    allure.addAttachment(label, Buffer.from(pngBase64, 'base64'), 'image/png');
  } catch {
    // Keep passing assertions green if the emulator drops a late screenshot request.
  }
}
