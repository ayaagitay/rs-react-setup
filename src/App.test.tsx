import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import type { CharactersResponse } from './types';

const mockResponse: CharactersResponse = {
  info: { count: 2, pages: 2, next: null, prev: null },
  results: [
    { id: 1, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: 'rick.png' },
    { id: 2, name: 'Morty Smith', status: 'Alive', species: 'Human', image: 'morty.png' },
  ],
};

const fetchMock = vi.fn();
const lastUrl = (): string => String(fetchMock.mock.lastCall?.[0]);

function renderApp(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  );
}

function BackButton() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      Go back
    </button>
  );
}

function renderAppWithBack(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <BackButton />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() =>
    Promise.resolve(new Response(JSON.stringify(mockResponse), { status: 200 })),
  );
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('routing', () => {
  it('shows the 404 page for an unknown route', () => {
    renderApp('/abc');
    expect(screen.getByText(/not found/iu)).toBeInTheDocument();
  });

  it('shows the about page', () => {
    renderApp('/about');
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});

describe('pagination', () => {
  it('shows characters and the page info', async () => {
    renderApp('/?page=1');
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(lastUrl()).toContain('page=1');
  });

  it('goes to the next page', async () => {
    renderApp('/?page=1');
    await screen.findByText('Rick Sanchez');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(lastUrl()).toContain('page=2');
  });

  it('Next keeps the search', async () => {
    renderApp('/?page=1&search=rick');
    await screen.findByText('Rick Sanchez');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(lastUrl()).toContain('page=2');
    expect(lastUrl()).toContain('name=rick');
  });

  it('goes to the previous page', async () => {
    renderApp('/?page=2');
    await screen.findByText('Rick Sanchez');
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
  });

  it('turns an invalid page into page 1', async () => {
    renderApp('/?page=abc');
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    expect(lastUrl()).toContain('page=1');
  });
});

describe('pagination buttons', () => {
  it('disables Previous on the first page', async () => {
    renderApp('/?page=1');
    await screen.findByText('Rick Sanchez');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('disables Next on the last page', async () => {
    renderApp('/?page=2');
    await screen.findByText('Rick Sanchez');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
  });
});

describe('search', () => {
  it('sends the search from the URL as name', async () => {
    renderApp('/?page=1&search=rick');
    await screen.findByText('Rick Sanchez');
    expect(lastUrl()).toContain('name=rick');
  });

  it('search resets to page 1 and sends the name', async () => {
    renderApp('/?page=2');
    await screen.findByText('Rick Sanchez');
    await userEvent.type(screen.getByRole('searchbox'), 'rick');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    expect(lastUrl()).toContain('name=rick');
    expect(lastUrl()).toContain('page=1');
  });

  it('Back after a search clears the input and the search', async () => {
    renderAppWithBack('/?page=1');
    await screen.findByText('Rick Sanchez');
    await userEvent.type(screen.getByRole('searchbox'), 'rick');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(lastUrl()).toContain('name=rick'));
    await userEvent.click(screen.getByRole('button', { name: 'Go back' }));
    await waitFor(() => expect(lastUrl()).not.toContain('name='));
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});

describe('errors', () => {
  it('shows a message when nothing is found', async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ error: 'There is nothing here' }), { status: 404 }),
      ),
    );
    renderApp('/?page=1');
    expect(await screen.findByText('No characters found')).toBeInTheDocument();
  });

  it('shows an error when the network fails', async () => {
    fetchMock.mockImplementation(() => Promise.reject(new Error('Network error')));
    renderApp('/?page=1');
    expect(await screen.findByText(/couldn't load characters/iu)).toBeInTheDocument();
  });

  it('shows an error when the server fails', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response('', { status: 500 })));
    renderApp('/?page=1');
    expect(await screen.findByText(/couldn't load characters/iu)).toBeInTheDocument();
  });
});
