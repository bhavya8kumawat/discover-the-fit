import { useCallback, useEffect, useState } from 'react';
import type { Inspiration, Moodboard } from '@/types';

const SAVED_KEY = 'discover-the-fit:saved';
const BOARDS_KEY = 'discover-the-fit:moodboards';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode) — demo data stays in memory only
  }
}

function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  useEffect(() => write(key, value), [key, value]);
  return [value, setValue] as const;
}

export function useSaved() {
  const [saved, setSaved] = usePersistentState<Inspiration[]>(SAVED_KEY, []);
  const [boards, setBoards] = usePersistentState<Moodboard[]>(BOARDS_KEY, []);

  const isSaved = useCallback(
    (id: string) => saved.some((i) => i.id === id),
    [saved],
  );

  const toggleSave = useCallback(
    (item: Inspiration) =>
      setSaved((prev) =>
        prev.some((i) => i.id === item.id)
          ? prev.filter((i) => i.id !== item.id)
          : [...prev, item],
      ),
    [setSaved],
  );

  const unsave = useCallback(
    (id: string) => setSaved((prev) => prev.filter((i) => i.id !== id)),
    [setSaved],
  );

  const createBoard = useCallback(
    (name: string): Moodboard | undefined => {
      const trimmed = name.trim();
      if (!trimmed) return undefined;
      const board: Moodboard = {
        id: `b${Date.now()}`,
        name: trimmed,
        createdAt: Date.now(),
        items: [],
      };
      setBoards((prev) => [...prev, board]);
      return board;
    },
    [setBoards],
  );

  const renameBoard = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setBoards((prev) =>
        prev.map((b) => (b.id === id ? { ...b, name: trimmed } : b)),
      );
    },
    [setBoards],
  );

  const deleteBoard = useCallback(
    (id: string) => setBoards((prev) => prev.filter((b) => b.id !== id)),
    [setBoards],
  );

  const addToBoard = useCallback(
    (boardId: string, item: Inspiration) => {
      setBoards((prev) =>
        prev.map((b) =>
          b.id === boardId && !b.items.some((i) => i.inspiration.id === item.id)
            ? { ...b, items: [...b.items, { inspiration: item, addedAt: Date.now() }] }
            : b,
        ),
      );
    },
    [setBoards],
  );

  const removeFromBoard = useCallback(
    (boardId: string, itemId: string) => {
      setBoards((prev) =>
        prev.map((b) =>
          b.id === boardId
            ? { ...b, items: b.items.filter((i) => i.inspiration.id !== itemId) }
            : b,
        ),
      );
    },
    [setBoards],
  );

  const savedIds = new Set(saved.map((i) => i.id));

  return {
    saved,
    boards,
    savedIds,
    isSaved,
    toggleSave,
    unsave,
    createBoard,
    renameBoard,
    deleteBoard,
    addToBoard,
    removeFromBoard,
  };
}

export type SavedApi = ReturnType<typeof useSaved>;
