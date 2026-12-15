import type { WeatherResult } from '../api/weather';
import type { Status, Units } from '../types';
import { WeatherCard } from './WeatherCard';

interface SearchResultProps {
  lastSearch: { city: string; units: Units } | null;
  status: Status;
  weather: WeatherResult | null;
  error: string | null;
  onSave: () => void;
}

export function SearchResult({ lastSearch, status, weather, error, onSave }: SearchResultProps) {
  return (
    <>
      {lastSearch && (
        <p>
          You searched: {lastSearch.city} ({lastSearch.units})
        </p>
      )}

      {status === 'idle' && <p>No searches yet.</p>}

      {status === 'loading' && <output>Loading weather…</output>}

      {status === 'success' && weather && lastSearch && (
        <WeatherCard weather={weather} units={lastSearch.units} onSave={onSave} />
      )}

      {status === 'error' && <p role="alert">{error}</p>}
    </>
  );
}
