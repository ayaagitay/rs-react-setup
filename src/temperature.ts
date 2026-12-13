import type { Units } from './types';

export function toCelsius(temperature: number, units: Units): number {
  if (units === 'imperial') return ((temperature - 32) * 5) / 9;
  return temperature;
}

// When showing: the saved Celsius -> the units of that city.
export function fromCelsius(tempC: number, units: Units): number {
  if (units === 'imperial') return (tempC * 9) / 5 + 32;
  return tempC;
}
