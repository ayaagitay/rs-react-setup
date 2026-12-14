import type { SavedLocation } from './types';

export type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'fetchStarted'; id: string }
  | {
      type: 'fetchSucceeded';
      id: string;
      weather: { tempC: number; code: number; fetchedAt: number };
    }
  | { type: 'fetchFailed'; id: string; error: string }
  | { type: 'cleared' };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added':
      if (state.some((location) => location.id === action.location.id)) return state;
      return [...state, action.location];

    case 'removed':
      return state.filter((location) => location.id !== action.id);

    case 'fetchStarted':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );

    case 'fetchSucceeded':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'success', weather: action.weather, error: undefined }
          : location,
      );

    case 'fetchFailed':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
    case 'cleared':
      return [];

    default:
      return state;
  }
}
