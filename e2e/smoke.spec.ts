import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('loads Kaizen Garden without errors or WCAG AA violations', async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error);
  });

  await page.goto('./');
  await expect(page.getByRole('banner')).toBeVisible({ timeout: 15_000 });

  // Dismiss welcome modal if visible on fresh localStorage so main workspace is audited
  const welcomeButton = page.getByRole('button', { name: /enter.*garden|get started|start/i });
  if (await welcomeButton.isVisible().catch(() => false)) {
    await welcomeButton.click();
  }

  await expect(page.getByText(/Level 1 Progress/i)).toBeVisible({ timeout: 10_000 });

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(pageErrors, 'Expected zero uncaught page errors').toEqual([]);
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
