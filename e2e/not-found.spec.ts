import { expect, test } from '@playwright/test';
import { mockCharactersApi } from './mockApi';

test('unknown URL shows 404 and links back to the catalog', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/this-page-does-not-exist');
  await expect(page.getByText(/not found/iu)).toBeVisible();

  await page.getByRole('link', { name: 'Back to catalog' }).click();
  await expect(page).toHaveURL(/page=1/u);
  await expect(page.getByRole('heading', { name: 'Characters' })).toBeVisible();
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});
