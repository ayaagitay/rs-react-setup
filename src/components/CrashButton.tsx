import { useState } from 'react';

export function CrashButton() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Test crash from the "Crash on purpose" button');
  }

  return (
    <button type="button" onClick={() => setShouldCrash(true)}>
      Crash on purpose
    </button>
  );
}
