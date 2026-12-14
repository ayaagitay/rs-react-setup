import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function fakeWeatherServer() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
    if (String(url).includes('geocoding')) {
      return Promise.resolve(
        Response.json({
          results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
        }),
      );
    }
    return Promise.resolve(Response.json({ current: { temperature_2m: 12, weather_code: 3 } }));
  });
}

async function searchAndSave(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('City'), 'London');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
}

beforeEach(() => {
  localStorage.clear();
  fakeWeatherServer();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('searches for a city and saves it', async () => {
    const user = userEvent.setup();
    render(<App />);

    await searchAndSave(user);

    const savedList = screen.getByRole('list');
    expect(within(savedList).getByText('London')).toBeInTheDocument();
  });

  it('removes a saved city', async () => {
    const user = userEvent.setup();
    render(<App />);
    await searchAndSave(user);

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('keeps the saved city after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await searchAndSave(user);

    unmount();
    render(<App />);

    const savedList = screen.getByRole('list');
    expect(within(savedList).getByText('London')).toBeInTheDocument();
  });
});

describe('App: search', () => {
  it('shows an error for an unknown city', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({}));
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('City'), 'Xyzzy');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("couldn't find a city");
  });

  it('uses the chosen units on the whole page', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await searchAndSave(user);

    expect(screen.getByText('London: 12°F, Overcast')).toBeInTheDocument();

    const savedList = screen.getByRole('list');
    expect(within(savedList).getByText(/12°F, Overcast/u)).toBeInTheDocument();
  });
});
