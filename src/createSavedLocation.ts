import type { WeatherResult } from './api/weather';
import { toCelsius } from './temperature';
import type { SavedLocation, Units } from './types';

export function createSavedLocation(
  weather: WeatherResult,
  units: Units,
  fetchedAt: number,
): SavedLocation {
  return {
    id: `${weather.latitude},${weather.longitude},${units}`,
    name: weather.name,
    latitude: weather.latitude,
    longitude: weather.longitude,
    units,
    weather: {
      tempC: toCelsius(weather.temperature, units),
      code: weather.code,
      fetchedAt,
    },
    status: 'success',
  };
}
