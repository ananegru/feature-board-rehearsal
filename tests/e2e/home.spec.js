import { test, expect } from '@playwright/test';

test('home page shows the board title', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Feature Board' })).toBeVisible();
});
