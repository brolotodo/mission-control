import { test, expect } from '@playwright/test';

test('operator view smoke', async ({ page }) => {
  // Suppress onboarding tour for deterministic test runs
  await page.addInitScript(() => { localStorage.setItem('iroh.onboard.v1','1'); });
  await page.goto('/');
  await expect(page.getByText('Iroh Mission Control')).toBeVisible();
  // Dismiss onboarding modal if present (it may show on first-run)
  const neverShow = page.getByText('Never show again');
  if (await neverShow.count() > 0) {
    await neverShow.click();
  }
  await expect(page.getByText(/Paper Trading/i)).toBeVisible();
  await expect(page.getByText(/Run health check/i)).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: 'playwright/operator-view.png', fullPage: true });
});
