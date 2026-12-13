import type { SavedLocation } from './types';

type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'fetchStarted'; id: string }
  | {
      type: 'fetchSucceeded';
      id: string;
      weather: { tempC: number; code: number; fetchedAt: number };
    }
  | { type: 'fetchFailed'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added':
      return [...state, action.location];

    case 'removed':
      return state.filter((location) => location.id !== action.id);

    default:
      return state;
  }
}
