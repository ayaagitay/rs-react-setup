/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { fetchWeather, toErrorMessage, type WeatherResult } from './api/weather';
import type { Status, Units } from './types';
import { describeWeather } from './weatherDescription';

export function App() {
  const [lastSearch, setLastSearch] = useState<{ city: string; units: Units } | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSearch(city: string, units: Units) {
    setLastSearch({ city, units });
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
          <p>
            {weather.name}: {Math.round(weather.temperature)}
            {lastSearch?.units === 'imperial' ? '°F' : '°C'}, {describeWeather(weather.code)}
          </p>
        )}

        {status === 'error' && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
