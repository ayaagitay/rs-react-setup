import { expect, test } from '@playwright/test';
import { mockCharactersApi } from './mockApi';

test('Next changes the page and Back returns', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/');
  await expect(page).toHaveURL(/page=1/u);
  await expect(page.getByText('Page 1 of 3')).toBeVisible();

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2/u);
  await expect(page.getByText('Page 2 of 3')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/page=1/u);
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});
