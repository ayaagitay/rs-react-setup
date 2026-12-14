import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the start value when nothing is saved', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('cities', ['Rome']));
    const [savedValue] = result.current;

    expect(savedValue).toEqual(['Rome']);
  });

  it('returns the saved data', () => {
    localStorage.setItem('cities', JSON.stringify(['London']));

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));
    const [savedValue] = result.current;

    expect(savedValue).toEqual(['London']);
  });

  it('returns the start value when the saved text is broken', () => {
    localStorage.setItem('cities', '{broken');

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', ['Rome']));
    const [savedValue] = result.current;

    expect(savedValue).toEqual(['Rome']);
  });

  it('saves a new value', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));
    const [, save] = result.current;

    save(['Paris']);

    expect(localStorage.getItem('cities')).toBe(JSON.stringify(['Paris']));
  });

  it('keeps working when saving fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is full');
    });
    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));
    const [, save] = result.current;

    expect(() => save(['Paris'])).not.toThrow();
  });
});
