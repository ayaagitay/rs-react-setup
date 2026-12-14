import type { Dispatch } from 'react';
import type { SavedLocationsAction } from '../savedLocationsReducer';
import type { SavedLocation } from '../types';

interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  return (
    <li>
      {location.name}
      <button type="button" onClick={() => dispatch({ type: 'removed', id: location.id })}>
        Remove
      </button>
    </li>
  );
}
