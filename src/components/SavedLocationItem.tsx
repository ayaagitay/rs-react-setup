import type { Dispatch } from 'react';
import { useEffect } from 'react';
import { fetchCurrentWeather, toErrorMessage } from '../api/weather';
import type { SavedLocationsAction } from '../savedLocationsReducer';
import type { SavedLocation } from '../types';
import { fromCelsius, toCelsius } from '../temperature';
import { describeWeather } from '../weatherDescription';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();

    async function refetch() {
      try {
        const current = await fetchCurrentWeather(latitude, longitude, units, controller.signal);
        dispatch({
          type: 'fetchSucceeded',
          id,
          weather: {
            tempC: toCelsius(current.temperature, units),
            code: current.code,
            fetchedAt: Date.now(),
          },
        });
      } catch (caughtError) {
        if (controller.signal.aborted) return;
        dispatch({ type: 'fetchFailed', id, error: toErrorMessage(caughtError) });
      }
    }

    refetch();

    return () => controller.abort();
  }, [id, latitude, longitude, units, status, dispatch]);

  return (
    <li>
      {location.name}
      {location.weather && (
        <p>
          {Math.round(fromCelsius(location.weather.tempC, location.units))}
          {location.units === 'imperial' ? '°F' : '°C'}, {describeWeather(location.weather.code)},
          updated {new Date(location.weather.fetchedAt).toLocaleTimeString()}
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
