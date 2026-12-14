import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types';
import { SavedLocations } from './SavedLocations';

const london: SavedLocation = {
  id: 'london',
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'imperial',
  weather: { tempC: 10, code: 3, fetchedAt: 0 },
  status: 'success',
};

describe('SavedLocations', () => {
  it('says when there are no saved locations', () => {
    render(<SavedLocations locations={[]} dispatch={vi.fn()} />);

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('shows a saved location with its weather', () => {
    render(<SavedLocations locations={[london]} dispatch={vi.fn()} />);

    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText(/50°F, Overcast/)).toBeInTheDocument();
  });

  it('asks to remove a location', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();
    render(<SavedLocations locations={[london]} dispatch={dispatch} />);

    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'removed', id: 'london' });
  });

  it('asks to refetch a location', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();
    render(<SavedLocations locations={[london]} dispatch={dispatch} />);

    await user.click(screen.getByRole('button', { name: 'Refetch' }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'fetchStarted', id: 'london' });
  });

  it('shows the error and keeps the old weather', () => {
    const failedLondon: SavedLocation = { ...london, status: 'error', error: 'No internet' };
    render(<SavedLocations locations={[failedLondon]} dispatch={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('No internet');
    expect(screen.getByText(/50°F, Overcast/)).toBeInTheDocument();
  });
});
