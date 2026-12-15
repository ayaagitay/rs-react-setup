import { useState, type SubmitEvent } from 'react';
import type { Units } from '../types';
interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = city.trim();
    if (trimmed === '') return;
    onSearch(trimmed, units);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        City
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="e.g. Tashkent"
        />
      </label>
      <label>
        Units
        <select
          value={units}
          onChange={(event) => setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric')}
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
      </label>
      <button type="submit" disabled={city.trim() === ''}>
        Search
      </button>
    </form>
  );
}
