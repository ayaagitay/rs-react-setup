import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation } from './types';

function makeLocation(id: string, changes: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id,
    name: 'London',
    latitude: 51.5,
    longitude: -0.12,
    units: 'metric',
    weather: { tempC: 12, code: 3, fetchedAt: 1000 },
    status: 'success',
    ...changes,
  };
}

describe('savedLocationsReducer: changing the list', () => {
  it('adds a new city to the end of the list', () => {
    const london = makeLocation('london');
    const paris = makeLocation('paris');

    const result = savedLocationsReducer([london], { type: 'added', location: paris });

    expect(result).toEqual([london, paris]);
  });

  it('does not add a city whose id is already in the list', () => {
    const london = makeLocation('london');
    const state = [london];

    const londonAgain = makeLocation('london', {
      weather: { tempC: 15, code: 0, fetchedAt: 2000 },
    });

    const result = savedLocationsReducer(state, { type: 'added', location: londonAgain });
    expect(result).toBe(state);
  });

  it('removes only the city with that id', () => {
    const london = makeLocation('london');
    const paris = makeLocation('paris');

    const result = savedLocationsReducer([london, paris], { type: 'removed', id: 'london' });

    expect(result).toEqual([paris]);
  });

  it('cleared: empties the list', () => {
    const result = savedLocationsReducer([makeLocation('london'), makeLocation('paris')], {
      type: 'cleared',
    });

    expect(result).toEqual([]);
  });
});

describe('savedLocationsReducer: refetching', () => {
  it('fetchStarted: sets loading, clears the old error and keeps the old weather', () => {
    const london = makeLocation('london', { status: 'error', error: 'Old error' });

    const [result] = savedLocationsReducer([london], { type: 'fetchStarted', id: 'london' });

    expect(result.status).toBe('loading');
    expect(result.error).toBeUndefined();
    expect(result.weather).toEqual(london.weather);
  });

  it('fetchStarted: does not change other cities', () => {
    const london = makeLocation('london');
    const paris = makeLocation('paris');

    const result = savedLocationsReducer([london, paris], { type: 'fetchStarted', id: 'london' });

    expect(result[1]).toBe(paris);
  });

  it('fetchSucceeded: replaces the weather, sets success and clears the error', () => {
    const london = makeLocation('london', { status: 'loading', error: 'Old error' });
    const newWeather = { tempC: 20, code: 0, fetchedAt: 2000 };

    const [result] = savedLocationsReducer([london], {
      type: 'fetchSucceeded',
      id: 'london',
      weather: newWeather,
    });

    expect(result.status).toBe('success');
    expect(result.weather).toEqual(newWeather);
    expect(result.error).toBeUndefined();
  });

  it('fetchFailed: sets error, saves the message and keeps the old weather', () => {
    const london = makeLocation('london', { status: 'loading' });

    const [result] = savedLocationsReducer([london], {
      type: 'fetchFailed',
      id: 'london',
      error: 'No internet',
    });

    expect(result.status).toBe('error');
    expect(result.error).toBe('No internet');
    expect(result.weather).toEqual(london.weather);
  });
});
