import { describe, expect, it } from 'vitest';
import { describeWeather } from './weatherDescription';

describe('describeWeather', () => {
  it('describes clear and cloudy weather', () => {
    expect(describeWeather(0)).toBe('Clear sky');
    expect(describeWeather(1)).toBe('Partly cloudy');
    expect(describeWeather(2)).toBe('Partly cloudy');
    expect(describeWeather(3)).toBe('Overcast');
  });

  it('describes fog', () => {
    expect(describeWeather(45)).toBe('Fog');
    expect(describeWeather(48)).toBe('Fog with frost');
  });

  it('describes drizzle at both edges', () => {
    expect(describeWeather(51)).toBe('Drizzle');
    expect(describeWeather(57)).toBe('Drizzle');
  });

  it('describes rain at both edges', () => {
    expect(describeWeather(61)).toBe('Rain');
    expect(describeWeather(67)).toBe('Rain');
  });

  it('describes snow at both edges', () => {
    expect(describeWeather(71)).toBe('Snow');
    expect(describeWeather(77)).toBe('Snow');
  });

  it('describes rain showers at both edges', () => {
    expect(describeWeather(80)).toBe('Rain showers');
    expect(describeWeather(82)).toBe('Rain showers');
  });

  it('describes snow showers at both edges', () => {
    expect(describeWeather(85)).toBe('Snow showers');
    expect(describeWeather(86)).toBe('Snow showers');
  });

  it('describes thunderstorms', () => {
    expect(describeWeather(95)).toBe('Thunderstorm');
    expect(describeWeather(96)).toBe('Thunderstorm with hail');
    expect(describeWeather(99)).toBe('Thunderstorm with hail');
  });

  it('returns a fallback for an unknown code', () => {
    expect(describeWeather(999)).toBe('Unknown weather');
  });
});
