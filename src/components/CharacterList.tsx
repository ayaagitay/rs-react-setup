import type { Character } from '../types';

interface CharacterListProps {
  characters: Character[];
}

export default function CharacterList({ characters }: CharacterListProps) {
  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <img src={character.image} alt={character.name} width={100} height={100} />
          <h2>{character.name}</h2>
          <p>
            {character.status} · {character.species}
          </p>
        </li>
      ))}
    </ul>
  );
}
