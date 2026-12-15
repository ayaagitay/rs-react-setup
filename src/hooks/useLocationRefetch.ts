import { useEffect, type Dispatch } from 'react';
import { fetchCurrentWeather, toErrorMessage } from '../api/weather';
import type { SavedLocationsAction } from '../savedLocationsReducer';
import { toCelsius } from '../temperature';
import type { SavedLocation } from '../types';

// When a saved city's status is 'loading', fetch its weather and report the result.
export function useLocationRefetch(
  location: SavedLocation,
  dispatch: Dispatch<SavedLocationsAction>,
) {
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
}
