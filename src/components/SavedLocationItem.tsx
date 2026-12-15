import type { Dispatch } from 'react';
import { useLocationRefetch } from '../hooks/useLocationRefetch';
import type { SavedLocationsAction } from '../savedLocationsReducer';
import type { SavedLocation } from '../types';
import { fromCelsius } from '../temperature';
import { describeWeather } from '../weatherDescription';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, status } = location;

  useLocationRefetch(location, dispatch);

  return (
    <li>
      {location.name}
      {location.weather && (
        <p>
          {Math.round(fromCelsius(location.weather.tempC, location.units))}
          {location.units === 'imperial' ? '°F' : '°C'}, {describeWeather(location.weather.code)},
          updated {new Date(location.weather.fetchedAt).toLocaleString()}
        </p>
      )}
      {status === 'loading' && <output>Loading…</output>}
      {status === 'error' && <p role="alert">{location.error}</p>}
      <button
        type="button"
        onClick={() => dispatch({ type: 'fetchStarted', id })}
        disabled={status === 'loading'}
      >
        Refetch
      </button>
      <button type="button" onClick={() => dispatch({ type: 'removed', id: location.id })}>
        Remove
      </button>
    </li>
  );
}
