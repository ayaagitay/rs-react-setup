import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather, toErrorMessage } from './weather';

function fakeWeatherServer() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
    if (String(url).includes('geocoding')) {
      return Promise.resolve(
        Response.json({
          results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
        }),
      );
    }
    return Promise.resolve(Response.json({ current: { temperature_2m: 12, weather_code: 3 } }));
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchWeather', () => {
  it('returns the place and the weather when everything works', async () => {
    fakeWeatherServer();

    const result = await fetchWeather('London', 'metric', new AbortController().signal);

    expect(result).toEqual({
      name: 'London',
      latitude: 51.5,
      longitude: -0.12,
      temperature: 12,
      code: 3,
    });
  });

  it('searches for the given city and asks for the weather at its coordinates', async () => {
    const fakeFetch = fakeWeatherServer();

    await fetchWeather('London', 'metric', new AbortController().signal);

    expect(fakeFetch).toHaveBeenCalledWith(
      expect.stringContaining('name=London'),
      expect.anything(),
    );
    expect(fakeFetch).toHaveBeenCalledWith(
      expect.stringContaining('latitude=51.5&longitude=-0.12'),
      expect.anything(),
    );
  });
});

describe('fetchWeather: units', () => {
  it('asks for Celsius when the units are metric', async () => {
    const fakeFetch = fakeWeatherServer();

    await fetchWeather('London', 'metric', new AbortController().signal);

    expect(fakeFetch).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=celsius'),
      expect.anything(),
    );
  });

  it('asks for Fahrenheit when the units are imperial', async () => {
    const fakeFetch = fakeWeatherServer();

    await fetchWeather('London', 'imperial', new AbortController().signal);

    expect(fakeFetch).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=fahrenheit'),
      expect.anything(),
    );
  });
});

describe('fetchWeather: errors', () => {
  it('fails with a friendly message when the city is not found', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({}));

    await expect(fetchWeather('Xyzzy', 'metric', new AbortController().signal)).rejects.toThrow(
      "We couldn't find a city called",
    );
  });

  it('fails with a friendly message when the city search server has an error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));

    await expect(fetchWeather('London', 'metric', new AbortController().signal)).rejects.toThrow(
      'Please try again later',
    );
  });

  it('fails with a friendly message when the weather server has an error', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('geocoding')) {
        return Promise.resolve(
          Response.json({
            results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
          }),
        );
      }
      return Promise.resolve(new Response(null, { status: 500 }));
    });

    await expect(fetchWeather('London', 'metric', new AbortController().signal)).rejects.toThrow(
      'Please try again later',
    );
  });
});

describe('toErrorMessage', () => {
  it('explains a missing internet connection', () => {
    expect(toErrorMessage(new TypeError('Failed to fetch'))).toContain(
      'Check your internet connection',
    );
  });

  it('gives back the message of our own errors', () => {
    expect(toErrorMessage(new Error('City not found'))).toBe('City not found');
  });

  it('has a fallback for anything else', () => {
    expect(toErrorMessage('something strange')).toBe('Something went wrong. Please try again.');
  });
});
