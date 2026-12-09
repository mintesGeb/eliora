import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { localDay } from '@/ui/StreakBlocks';

/**
 * The family's own library on this device: favorite stories, and where each recording was
 * paused so it can pick up there next time. Nothing about the child is recorded.
 */
type Position = { t: number; d: number; at: string };
type Data = { favorites: string[]; positions: Record<string, Position>; listenOnly: boolean; showLyrics: boolean; /** Days the family opened Eliora (YYYY-MM-DD), for the block board. */ days: string[] };
const KEY = 'eliora.library.v1';

type Api = Data & {
  isFavorite: (storyId: string) => boolean;
  toggleFavorite: (storyId: string) => void;
  /** Saved spot in a recording, if it's worth resuming (not at the very start or end). */
  resumeAt: (id: string) => number | null;
  /** How long the recording was when the position was saved (to ignore positions from an older, different-length recording). */
  savedLength: (id: string) => number | null;
  savePosition: (id: string, t: number, d: number) => void;
  clearPosition: (id: string) => void;
  /** Listen mode for parents (see useListenMode). */
  setListenOnly: (on: boolean) => void;
  /** Song words open under the player (remembered). */
  setShowLyrics: (on: boolean) => void;
};

const Ctx = createContext<Api | null>(null);
export const useLibrary = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLibrary outside LibraryProvider');
  return v;
};

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>({ favorites: [], positions: {}, listenOnly: false, showLyrics: false, days: [] });
  const latest = useRef(data);
  latest.current = data;
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      const saved: Data = { favorites: [], positions: {}, showLyrics: false, days: [], ...(v ? JSON.parse(v) : {}), listenOnly: false /* Listen is chosen per session: the app opens on pictures */ };
      const today = localDay();
      // Opening the app today drops today's block on the board.
      write(saved.days.includes(today) ? saved : { ...saved, days: [...saved.days, today].slice(-400) });
    }).catch(() => {});
  }, []);
  const write = (next: Data) => { setData(next); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); };

  const api: Api = {
    ...data,
    isFavorite: (id) => data.favorites.includes(id),
    toggleFavorite: (id) => {
      const d = latest.current;
      write({ ...d, favorites: d.favorites.includes(id) ? d.favorites.filter((x) => x !== id) : [id, ...d.favorites] });
    },
    resumeAt: (id) => {
      const p = data.positions[id];
      return p && p.t > 10 && p.t < p.d - 15 ? p.t : null;
    },
    savedLength: (id) => data.positions[id]?.d ?? null,
    savePosition: (id, t, d) => {
      const cur = latest.current;
      write({ ...cur, positions: { ...cur.positions, [id]: { t, d, at: new Date().toISOString() } } });
    },
    setListenOnly: (on) => write({ ...latest.current, listenOnly: on }),
    setShowLyrics: (on) => write({ ...latest.current, showLyrics: on }),
    clearPosition: (id) => {
      const cur = latest.current;
      if (!cur.positions[id]) return;
      const positions = { ...cur.positions };
      delete positions[id];
      write({ ...cur, positions });
    },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
