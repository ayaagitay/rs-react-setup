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
      <h1>Weather Dashboard</h1>
      <section>
        <h2>Search Bas</h2>
        <SearchBar onSearch={handleSearch} />
      </section>
      <section>
        <h2>Last searched result</h2>
        {lastSearch ? (
          <p>
            You searched: {lastSearch.city} ({lastSearch.units})
          </p>
        ) : (
          <p>No searches yet.</p>
        )}
      </section>
    </main>
  );
}
