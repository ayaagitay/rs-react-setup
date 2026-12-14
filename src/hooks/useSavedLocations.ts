import { useEffect, useReducer } from 'react';
import { savedLocationsReducer } from '../savedLocationsReducer';
import type { SavedLocation } from '../types';
import { useLocalStorage } from './useLocalStorage';

export function useSavedLocations() {
  const [storedLocations, saveLocations] = useLocalStorage<SavedLocation[]>('savedLocations', []);
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, storedLocations);

  useEffect(() => {
    saveLocations(savedLocations);
  }, [savedLocations, saveLocations]);

  return { savedLocations, dispatch };
}
