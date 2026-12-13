/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';

export function App() {
  const [lastSearch, setLastSearch] = useState<{ city: string; units: Units } | null>(null);

  function handleSearch(city: string, units: Units) {
    setLastSearch({ city, units });
  }

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
      {lastSearch && (
        <p>
          You searched: {lastSearch.city} ({lastSearch.units})
        </p>
      )}
    </main>
  );
}
