import { describe, expect, it } from 'vitest';
import type { WeatherResult } from './api/weather';
import { createSavedLocation } from './createSavedLocation';

const london: WeatherResult = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  temperature: 50,
  code: 3,
};

describe('createSavedLocation', () => {
  it('builds a saved city from the search result', () => {
    const result = createSavedLocation(london, 'imperial', 1000);

    expect(result).toEqual({
      id: '51.5,-0.12,imperial',
      name: 'London',
      latitude: 51.5,
      longitude: -0.12,
      units: 'imperial',
      weather: { tempC: 10, code: 3, fetchedAt: 1000 },
      status: 'success',
    });
  });

  it('gives the same city different ids in metric and imperial', () => {
    const metric = createSavedLocation(london, 'metric', 1000);
    const imperial = createSavedLocation(london, 'imperial', 1000);

    expect(metric.id).not.toBe(imperial.id);
  });
});
