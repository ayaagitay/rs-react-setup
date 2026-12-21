import type { FormEvent } from 'react';

interface SearchBarProps {
  initialValue: string;
  onSearch: (value: string) => void;
}

export default function SearchBar({ initialValue, onSearch }: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const raw = new FormData(event.currentTarget).get('search');
    const value = typeof raw === 'string' ? raw.trim() : '';
    onSearch(value);
  };

  return (
    <search>
      <form onSubmit={handleSubmit}>
        <input
          type="search"
          name="search"
          defaultValue={initialValue}
          aria-label="Search characters"
          placeholder="Search by name"
        />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
