import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CrashButton } from './CrashButton';
import { ErrorBoundary } from './ErrorBoundary';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('shows a message when the list crashes', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary onClear={vi.fn()}>
        <p>My list</p>
        <CrashButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Crash on purpose' }));

    expect(screen.getByRole('alert')).toHaveTextContent('could not be shown');
    expect(screen.queryByText('My list')).not.toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(
      'Saved list crashed:',
      expect.any(Error),
      expect.anything(),
    );
  });
});

describe('ErrorBoundary: recovery', () => {
  it('brings the list back after Try again', async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary onClear={vi.fn()}>
        <p>My list</p>
        <CrashButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Crash on purpose' }));
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('My list')).toBeInTheDocument();
  });

  it('asks to clear the saved locations and brings the list back', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <ErrorBoundary onClear={onClear}>
        <p>My list</p>
        <CrashButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Crash on purpose' }));
    await user.click(screen.getByRole('button', { name: 'Clear saved locations' }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByText('My list')).toBeInTheDocument();
  });
});
