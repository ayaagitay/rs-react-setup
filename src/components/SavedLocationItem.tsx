import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../savedLocationsReducer';
import type { SavedLocation } from '../types';
import { fromCelsius } from '../temperature';
import { describeWeather } from '../weatherDescription';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  return (
    <li>
      {location.name}
      {location.weather && (
        <p>
          {Math.round(fromCelsius(location.weather.tempC, location.units))}
          {location.units === 'imperial' ? '°F' : '°C'}, {describeWeather(location.weather.code)},
          updated {new Date(location.weather.fetchedAt).toLocaleTimeString()}
        </p>
      )}
      <button type="button" onClick={() => dispatch({ type: 'removed', id: location.id })}>
        Remove
      </button>
    </li>
  );
}
