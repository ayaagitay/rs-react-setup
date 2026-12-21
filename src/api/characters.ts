import type { CharactersResponse } from '../types';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse | null> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }

  const response = await fetch(`${BASE_URL}?${params.toString()}`, { signal });

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data: CharactersResponse = await response.json();
  return data;
}
