import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['node_modules/**', 'allure-results/**', 'allure-report/**', 'logs/**', 'screenshots/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'wdio.conf.ts'],
    rules: {
      // Disallow static pauses so timing relies on explicit UiAutomator2 waits.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "CallExpression[callee.property.name='pause'][callee.object.name=/^(browser|driver)$/]",
          message: 'Use explicit waits (waitForDisplayed / waitUntil) instead of static pause().',
        },
      ],
    },
  },
);
