import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

/**
 * A gentle record of stories and songs the family has shared, kept on the device.
 * No streaks, no timers, no guilt: just a growing list, like a family tree.
 */
export type SharedEntry = { itemId: string; kind: 'story' | 'song'; how: 'listened' | 'read' | 'sang'; at: string };
const KEY = 'eliora.shared.v1';

const Ctx = createContext<{ entries: SharedEntry[]; record: (e: Omit<SharedEntry, 'at'>) => void }>({ entries: [], record: () => {} });
export const useSharedRecord = () => useContext(Ctx);

export function SharedRecordProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<SharedEntry[]>([]);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setEntries(JSON.parse(v))).catch(() => {});
  }, []);
  const record = (e: Omit<SharedEntry, 'at'>) =>
    setEntries((prev) => {
      const today = new Date().toISOString().slice(0, 10);
      if (prev.some((p) => p.itemId === e.itemId && p.how === e.how && p.at.startsWith(today))) return prev;
      const next = [{ ...e, at: new Date().toISOString() }, ...prev];
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  return <Ctx.Provider value={{ entries, record }}>{children}</Ctx.Provider>;
}
