import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WeatherCard } from './WeatherCard';

const london = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  temperature: 11.6,
  code: 3,
};

describe('WeatherCard', () => {
  it('shows the city, temperature and description', () => {
    render(<WeatherCard weather={london} units="metric" onSave={vi.fn()} />);

    expect(screen.getByText('London: 12°C, Overcast')).toBeInTheDocument();
  });

  it('shows °F for imperial', () => {
    render(<WeatherCard weather={london} units="imperial" onSave={vi.fn()} />);

    expect(screen.getByText('London: 12°F, Overcast')).toBeInTheDocument();
  });

  it('calls onSave when Save location is clicked', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<WeatherCard weather={london} units="metric" onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
