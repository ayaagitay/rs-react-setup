import { useCallback, useState } from 'react';

export function useLocalStorage<T>(key: string, startValue: T): [T, (value: T) => void] {
  const [savedValue] = useState<T>(() => {
    try {
      const text = localStorage.getItem(key);
      if (text === null) return startValue;
      return JSON.parse(text) as T;
    } catch {
      return startValue;
    }
  });

  const save = useCallback(
    (value: T) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    },
    [key],
  );

  return [savedValue, save];
}
