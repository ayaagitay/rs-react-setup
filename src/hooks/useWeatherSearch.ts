import { useEffect, useState } from 'react';
import { fetchWeather, toErrorMessage, type WeatherResult } from '../api/weather';
import type { Status, Units } from '../types';

export function useWeatherSearch(lastSearch: { city: string; units: Units } | null) {
  const [status, setStatus] = useState<Status>('idle');
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  return { status, weather, error };
}
