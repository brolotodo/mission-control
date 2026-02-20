import { test, expect } from '@playwright/test';

test('dashboard smoke', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Iroh Mission Control')).toBeVisible();
  await expect(page.getByText(/Paper Trading/i)).toBeVisible();
  await page.screenshot({ path: 'playwright/dashboard-smoke.png', fullPage: true });
});
