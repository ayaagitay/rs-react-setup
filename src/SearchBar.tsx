import { useState } from 'react';

export function SearchBar() {
  const [city, setCity] = useState('');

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
    </form>
  );
}
