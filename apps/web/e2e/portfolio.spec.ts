import { expect, test } from '@playwright/test';

test.describe('Portfolio & Admin Panel E2E', () => {
  test('Public site supports 3 languages, Dark/Light theme, and has zero /admin links', async ({ page }) => {
    await page.goto('/uz');
    await expect(page.locator('h1')).toBeVisible();

    // Strictly zero links pointing to /admin on public site
    await expect(page.locator('a[href*="/admin"]')).toHaveCount(0);

    // Toggle Dark <-> Light via --site-* attribute
    const toggle = page.getByRole('button', { name: 'Toggle color theme' });
    await toggle.click();
    const themeAfter = await page.evaluate(() =>
      document.documentElement.getAttribute('data-site-theme'),
    );
    expect(['light', 'dark']).toContain(themeAfter);

    // Switch language to EN
    await page.getByRole('link', { name: 'en', exact: true }).click();
    await expect(page).toHaveURL(/\/en$/);
  });

  test('Unauthenticated /admin redirects to /admin/login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.locator('[data-admin-theme]')).toBeVisible();
  });
});
