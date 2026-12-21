import { useEffect, useState } from 'react';
import { fetchCharacters } from '../api/characters';
import type { CharactersResponse } from '../types';
import CharacterList from './CharacterList';
import Pagination from './Pagination';

interface CharacterResultsProps {
  page: number;
  search: string;
  onPageChange: (page: number) => void;
}

export default function CharacterResults({ page, search, onPageChange }: CharacterResultsProps) {
  const [data, setData] = useState<CharactersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchCharacters(page, search, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Couldn't load characters. Check your connection and try again.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page, search]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>No characters found</p>;

  return (
    <>
      <CharacterList characters={data.results} />
      <Pagination page={page} totalPages={data.info.pages} onPageChange={onPageChange} />
    </>
  );
}
