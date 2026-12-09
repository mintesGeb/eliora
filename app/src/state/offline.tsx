import AsyncStorage from '@react-native-async-storage/async-storage';
import { audioBytes } from '@/content/generated/audioBytes';
import { Directory, File, Paths } from 'expo-file-system';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { ASSET_BASE_URL } from '@/config';
import { clearLocal, setLocal } from '@/content/offlineIndex';
import { getStory, storyAssetKeys } from '@/content/registry';

/**
 * Save for offline: a story's pictures and audio downloaded to the phone, so it plays with no
 * Wi-Fi or data (a weak-signal bedroom, the car, a plane). Files live in the app's documents
 * folder; the list of saved stories is kept with the app's other settings.
 */
type Index = { stories: Record<string, string[]>; files: Record<string, { uri: string; bytes: number }> };
const KEY = 'eliora.offline.v1';
const EMPTY: Index = { stories: {}, files: {} };

type Api = {
  /** False on the web and in builds that bundle their files. */
  available: boolean;
  ready: boolean;
  savedIds: string[];
  isSaved: (storyId: string) => boolean;
  /** 0..1 while a story is saving, else undefined. */
  progress: (storyId: string) => number | undefined;
  save: (storyId: string) => Promise<string | null>;
  remove: (storyId: string) => void;
  removeAll: () => void;
  bytes: number;
};

const Ctx = createContext<Api | null>(null);
export const useOffline = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useOffline outside OfflineProvider');
  return v;
};

const AVAILABLE = Platform.OS !== 'web' && !!ASSET_BASE_URL;
const dir = () => new Directory(Paths.document, 'media');
const fileName = (key: string) => key.replace(/[^a-zA-Z0-9._-]/g, '_');

export function OfflineProvider({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState<Index>(EMPTY);
  const [ready, setReady] = useState(!AVAILABLE);
  const [busy, setBusy] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!AVAILABLE) return;
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (!v) return;
        const d: Index = JSON.parse(v);
        // Use only files that are really still on the phone, and still the current recording:
        // a recording replaced under the same name (a new narration) has a different size, so the
        // old copy is deleted and the story streams the new one until it's saved again.
        for (const [key, f] of Object.entries(d.files)) {
          const want = audioBytes[key];
          const stale = want !== undefined && f.bytes > 0 && f.bytes !== want;
          try {
            const file = new File(f.uri);
            if (file.exists && !stale) setLocal(key, f.uri);
            else { if (file.exists) file.delete(); delete d.files[key]; }
          } catch { delete d.files[key]; }
        }
        setIndex(d);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const persist = (next: Index) => { setIndex(next); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); };

  const save = async (storyId: string): Promise<string | null> => {
    const story = getStory(storyId);
    if (!AVAILABLE || !story || busy[storyId] !== undefined) return null;
    const keys = storyAssetKeys(story);
    if (!keys.length) return 'Nothing to save for this story yet.';
    const folder = dir();
    try { if (!folder.exists) folder.create({ intermediates: true }); } catch {}
    setBusy((b) => ({ ...b, [storyId]: 0 }));
    const files = { ...index.files };
    let done = 0;
    try {
      for (const key of keys) {
        if (!files[key]) {
          const target = new File(folder, fileName(key));
          const got = await File.downloadFileAsync(`${ASSET_BASE_URL!.replace(/\/$/, '')}/${key}`, target, { idempotent: true });
          files[key] = { uri: got.uri, bytes: got.size ?? 0 };
          setLocal(key, got.uri);
        }
        done += 1;
        setBusy((b) => ({ ...b, [storyId]: done / keys.length }));
      }
      persist({ stories: { ...index.stories, [storyId]: keys }, files });
      return null;
    } catch {
      // Keep what finished so a retry continues from there.
      persist({ stories: index.stories, files });
      return "Couldn't finish saving. Check your connection and try again.";
    } finally {
      setBusy((b) => { const n = { ...b }; delete n[storyId]; return n; });
    }
  };

  const dropFiles = (next: Index, keys: string[]) => {
    const stillUsed = new Set(Object.values(next.stories).flat());
    for (const key of keys) {
      if (stillUsed.has(key) || !next.files[key]) continue;
      try { new File(next.files[key].uri).delete(); } catch {}
      clearLocal(key);
      delete next.files[key];
    }
  };

  const remove = (storyId: string) => {
    const keys = index.stories[storyId] ?? [];
    const next: Index = { stories: { ...index.stories }, files: { ...index.files } };
    delete next.stories[storyId];
    dropFiles(next, keys);
    persist(next);
  };

  const removeAll = () => {
    for (const key of Object.keys(index.files)) clearLocal(key);
    try { const d = dir(); if (d.exists) d.delete(); } catch {}
    persist(EMPTY);
  };

  const value: Api = {
    available: AVAILABLE,
    ready,
    savedIds: Object.keys(index.stories),
    isSaved: (id) => !!index.stories[id],
    progress: (id) => busy[id],
    save,
    remove,
    removeAll,
    bytes: Object.values(index.files).reduce((n, f) => n + (f.bytes || 0), 0),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
