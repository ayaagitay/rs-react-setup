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
import type { Units, SavedLocation } from './types';
import { toCelsius } from './temperature';
import { SavedLocations } from './components/SavedLocations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CrashButton } from './components/CrashButton';
import { WeatherCard } from './components/WeatherCard';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const [lastSearch, setLastSearch] = useState<{ city: string; units: Units } | null>(null);
  const { status, weather, error } = useWeatherSearch(lastSearch);
  const { savedLocations, dispatch } = useSavedLocations();
  function handleSearch(city: string, units: Units) {
    setLastSearch({ city, units });
  }

  function handleSave() {
    if (weather === null || lastSearch === null) return;

    const location: SavedLocation = {
      id: `${weather.latitude},${weather.longitude},${lastSearch.units}`,
      name: weather.name,
      latitude: weather.latitude,
      longitude: weather.longitude,
      units: lastSearch.units,
      weather: {
        tempC: toCelsius(weather.temperature, lastSearch.units),
        code: weather.code,
        fetchedAt: Date.now(),
      },
      status: 'success',
    };

    dispatch({ type: 'added', location });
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
        {lastSearch && (
          <p>
            You searched: {lastSearch.city} ({lastSearch.units})
          </p>
        )}

        {status === 'idle' && <p>No searches yet.</p>}

        {status === 'loading' && <output>Loading weather…</output>}

        {status === 'success' && weather && lastSearch && (
          <WeatherCard weather={weather} units={lastSearch.units} onSave={handleSave} />
        )}

        {status === 'error' && <p role="alert">{error}</p>}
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
