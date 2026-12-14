/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState, useEffect, useReducer } from 'react';
import { SearchBar } from './components/SearchBar';
import { fetchWeather, toErrorMessage, type WeatherResult } from './api/weather';
import type { Status, Units, SavedLocation } from './types';
import { describeWeather } from './weatherDescription';
import { toCelsius } from './temperature';
import { savedLocationsReducer } from './savedLocationsReducer';
import { SavedLocations } from './components/SavedLocations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CrashButton } from './components/CrashButton';

export function App() {
  const [lastSearch, setLastSearch] = useState<{ city: string; units: Units } | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [storedLocations, saveLocations] = useLocalStorage<SavedLocation[]>('savedLocations', []);
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, storedLocations);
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

  useEffect(() => {
    if (lastSearch === null) return;

    const controller = new AbortController();

    async function loadWeather(city: string, units: Units) {
      setStatus('loading');
      setError(null);
      try {
        const result = await fetchWeather(city, units, controller.signal);

        setWeather(result);
        setStatus('success');
      } catch (caughtError) {
        if (controller.signal.aborted) return;

        setError(toErrorMessage(caughtError));
        setStatus('error');
      }
    }

    loadWeather(lastSearch.city, lastSearch.units);

    return () => controller.abort();
  }, [lastSearch]);

  useEffect(() => {
    saveLocations(savedLocations);
  }, [savedLocations, saveLocations]);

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

        {status === 'success' && weather && (
          <div>
            <p>
              {weather.name}: {Math.round(weather.temperature)}
              {lastSearch?.units === 'imperial' ? '°F' : '°C'}, {describeWeather(weather.code)}
            </p>
            <button type="button" onClick={handleSave}>
              Save location
            </button>
          </div>
        )}

        {status === 'error' && <p role="alert">{error}</p>}
      </section>

      <section>
        <h2>Saved locations</h2>
        <ErrorBoundary onClear={() => dispatch({ type: 'cleared' })}>
          <SavedLocations locations={savedLocations} dispatch={dispatch} />
          <CrashButton />
        </ErrorBoundary>
      </section>
    </main>
  );
}
