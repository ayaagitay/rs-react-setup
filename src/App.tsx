import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';
import { SavedLocations } from './components/SavedLocations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CrashButton } from './components/CrashButton';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { createSavedLocation } from './createSavedLocation';
import { SearchResult } from './components/SearchResult';

export function App() {
  const [lastSearch, setLastSearch] = useState<{ city: string; units: Units } | null>(null);
  const { status, weather, error } = useWeatherSearch(lastSearch);
  const { savedLocations, dispatch } = useSavedLocations();

  function handleSearch(city: string, units: Units) {
    setLastSearch({ city, units });
  }

  function handleSave() {
    if (weather === null || lastSearch === null) return;
    dispatch({
      type: 'added',
      location: createSavedLocation(weather, lastSearch.units, Date.now()),
    });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section>
        <h2>Search Bar</h2>
        <SearchBar onSearch={handleSearch} />
      </section>

      <section>
        <h2>Last searched result</h2>
        <SearchResult
          lastSearch={lastSearch}
          status={status}
          weather={weather}
          error={error}
          onSave={handleSave}
        />
      </section>

      <section className="saved">
        <h2>Saved locations</h2>
        <ErrorBoundary onClear={() => dispatch({ type: 'cleared' })}>
          <SavedLocations locations={savedLocations} dispatch={dispatch} />
          <CrashButton />
        </ErrorBoundary>
      </section>
    </main>
  );
}
