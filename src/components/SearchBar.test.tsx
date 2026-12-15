import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('disables Search while the input is empty', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });

  it('passes on the city without extra spaces and the chosen units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByLabelText('City'), '  London  ');
    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });

  it('keeps Search disabled when the input has only spaces', async () => {
    const user = userEvent.setup();
    render(<SearchBar onSearch={vi.fn()} />);

    await user.type(screen.getByLabelText('City'), '   ');

    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });
});
