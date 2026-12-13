import { useState } from 'react';
import type { Units } from './types';

export function SearchBar() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <form>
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
    </form>
  );
}
