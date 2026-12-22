import { expect, test } from '@playwright/test';
import { mockCharactersApi } from './mockApi';

test('search updates the URL and resets to page 1', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/?page=3');
  await expect(page.getByText('Page 3 of 3')).toBeVisible();

  await page.getByRole('searchbox').fill('rick');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/search=rick/u);
  await expect(page).toHaveURL(/page=1/u);
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
});
