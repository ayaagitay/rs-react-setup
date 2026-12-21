import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import CharacterResults from '../components/CharacterResults';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page'));
  const isValidPage = Number.isInteger(page) && page > 0;
  const search = searchParams.get('search') ?? '';

  useEffect(() => {
    if (!isValidPage) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', '1');
          return next;
        },
        { replace: true },
      );
    }
  }, [isValidPage, setSearchParams]);

  const goToPage = (newPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(newPage));
      return next;
    });
  };

  return (
    <section>
      <h1>Characters</h1>
      {isValidPage && (
        <CharacterResults
          key={`${page}-${search}`}
          page={page}
          search={search}
          onPageChange={goToPage}
        />
      )}
    </section>
  );
}
