import { describe, expect, it } from 'vitest';
import { fromCelsius, toCelsius } from './temperature';

describe('toCelsius', () => {
  it('converts Fahrenheit to Celsius for imperial', () => {
    expect(toCelsius(212, 'imperial')).toBe(100);
    expect(toCelsius(32, 'imperial')).toBe(0);
  });

  it('returns the same number for metric', () => {
    expect(toCelsius(12, 'metric')).toBe(12);
  });
});

describe('fromCelsius', () => {
  it('converts Celsius to Fahrenheit for imperial', () => {
    expect(fromCelsius(100, 'imperial')).toBe(212);
    expect(fromCelsius(0, 'imperial')).toBe(32);
  });

  it('returns the same number for metric', () => {
    expect(fromCelsius(12, 'metric')).toBe(12);
  });

  it('gets back the original value after converting there and back', () => {
    expect(fromCelsius(toCelsius(54, 'imperial'), 'imperial')).toBeCloseTo(54);
  });
});
