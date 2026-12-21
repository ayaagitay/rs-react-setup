import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App', () => {
  it('shows the 404 page for an unknown route', () => {
    render(
      <MemoryRouter initialEntries={['/abc']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText(/not found/iu)).toBeInTheDocument();
  });

  it('shows the about page', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});
