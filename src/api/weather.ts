import type { Units } from '../types';

interface GeocodingResponse {
  results?: { name: string; latitude: number; longitude: number }[];
}

interface ForecastResponse {
  current: { temperature_2m: number; weather_code: number };
}

export interface WeatherResult {
  name: string;
  latitude: number;
  longitude: number;
  temperature: number;
  code: number;
}

export async function fetchWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherResult> {
  const geoUrl =
    'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(city) + '&count=1';
  const geoResponse = await fetch(geoUrl, { signal });

  if (!geoResponse.ok) {
    throw new Error("Can't load the weather right now. Please try again later.");
  }

  const geoData: GeocodingResponse = await geoResponse.json();
  const place = geoData.results?.[0];
  if (!place) {
    throw new Error(`We couldn't find a city called "${city}". Check the spelling and try again.`);
  }

  const temperatureUnit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const weatherUrl =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`;
  const weatherResponse = await fetch(weatherUrl, { signal });

  if (!weatherResponse.ok) {
    throw new Error("Can't load the weather right now. Please try again later.");
  }

  const weatherData: ForecastResponse = await weatherResponse.json();

  return {
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    temperature: weatherData.current.temperature_2m,
    code: weatherData.current.weather_code,
  };
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return "Can't load the weather right now. Check your internet connection and try again.";
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
