import type { Page } from '@playwright/test';

const TINY_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

export async function mockCharactersApi(page: Page) {
  await page.route(
    (url) => url.hostname === 'rickandmortyapi.com',
    async (route) => {
      const url = new URL(route.request().url());
      const pageNumber = Number(url.searchParams.get('page') ?? '1');
      const name = url.searchParams.get('name');

      await route.fulfill({
        json: {
          info: { count: name ? 1 : 3, pages: name ? 1 : 3, next: null, prev: null },
          results: [
            {
              id: pageNumber,
              name: name ? 'Rick Sanchez' : `Character ${pageNumber}`,
              status: 'Alive',
              species: 'Human',
              image: TINY_IMAGE,
            },
          ],
        },
      });
    },
  );
}
