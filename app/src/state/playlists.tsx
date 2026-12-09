import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { defaultPlaylists, favoritesStyle, FAVORITES_ID, ownStyles, type ListStyle } from '@/content/playlists';
import { supabase, useAuth } from './auth';

/**
 * The family's song lists: favorite songs, their own playlists, and which ready-made playlists
 * they've hidden. Kept on the phone, and in the parent's account when signed in
 * (parent_settings.playlists), so they follow the family to a new phone.
 */
type Own = { id: string; name: string; songIds: string[]; style: number };
type Data = { favSongs: string[]; own: Own[]; hidden: string[]; updatedAt: string };
export type Playlist = ListStyle & { id: string; name: string; blurb?: string; songIds: string[]; kind: 'favorites' | 'default' | 'own' };

type Api = {
  /** Every playlist to show, in order: Favorites, the ready-made ones not hidden, then the family's own. */
  lists: Playlist[];
  get: (id: string) => Playlist | undefined;
  hiddenCount: number;
  isFavSong: (songId: string) => boolean;
  toggleFavSong: (songId: string) => void;
  create: (name: string, firstSong?: string) => string;
  rename: (id: string, name: string) => void;
  /** Own playlists are deleted; ready-made ones are only hidden for this family. Favorites stays. */
  remove: (id: string) => void;
  restoreDefaults: () => void;
  inList: (id: string, songId: string) => boolean;
  toggleInList: (id: string, songId: string) => void;
  removeFromList: (id: string, songId: string) => void;
};

const KEY = 'eliora.playlists.v1';
const EMPTY: Data = { favSongs: [], own: [], hidden: [], updatedAt: new Date(0).toISOString() };
const Ctx = createContext<Api | null>(null);
export const usePlaylists = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePlaylists outside PlaylistsProvider');
  return v;
};

export function PlaylistsProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const userId = auth.session?.user.id ?? null;
  const [data, setData] = useState<Data>(EMPTY);
  const latest = useRef(data); latest.current = data;
  const loaded = useRef(false);
  const synced = useRef<string | null>(null);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setData({ ...EMPTY, ...JSON.parse(v) }); }).catch(() => {}).finally(() => { loaded.current = true; });
  }, []);

  // Signed in: the newer of the phone's copy and the account's copy wins.
  useEffect(() => {
    if (!userId || synced.current === userId) return;
    const t = setTimeout(() => {
      synced.current = userId;
      supabase().from('parent_settings').select('playlists').eq('user_id', userId).maybeSingle().then(({ data: row, error }) => {
        if (error) return; // e.g. the column isn't there yet: keep working on the phone
        const remote = row?.playlists as Data | null | undefined;
        if (remote && remote.updatedAt > latest.current.updatedAt) { setData({ ...EMPTY, ...remote }); AsyncStorage.setItem(KEY, JSON.stringify(remote)).catch(() => {}); }
        else push(latest.current);
      });
    }, 600); // after the phone's copy has loaded
    return () => clearTimeout(t);
  }, [userId]);

  const push = (d: Data) => {
    if (!userId) return;
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      supabase().from('parent_settings').upsert({ user_id: userId, playlists: d, updated_at: new Date().toISOString() }).then(() => {});
    }, 800);
  };
  const write = (change: (d: Data) => Data) => {
    const next = { ...change(latest.current), updatedAt: new Date().toISOString() };
    latest.current = next;
    setData(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    push(next);
  };

  const lists: Playlist[] = [
    { id: FAVORITES_ID, name: 'Favorites', blurb: 'Songs you love', songIds: data.favSongs, kind: 'favorites', ...favoritesStyle },
    ...defaultPlaylists.filter((p) => !data.hidden.includes(p.id)).map((p) => ({ id: p.id, name: p.name, blurb: p.blurb, songIds: p.songIds(), kind: 'default' as const, icon: p.icon, colors: p.colors })),
    ...data.own.map((o) => ({ id: o.id, name: o.name, songIds: o.songIds, kind: 'own' as const, ...ownStyles[o.style % ownStyles.length] })),
  ];
  const get = (id: string) => lists.find((l) => l.id === id);
  const toggle = (arr: string[], x: string) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);

  const api: Api = {
    lists, get,
    hiddenCount: data.hidden.length,
    isFavSong: (songId) => data.favSongs.includes(songId),
    toggleFavSong: (songId) => write((d) => ({ ...d, favSongs: d.favSongs.includes(songId) ? d.favSongs.filter((x) => x !== songId) : [songId, ...d.favSongs] })),
    create: (name, firstSong) => {
      const id = `own-${Date.now().toString(36)}`;
      write((d) => ({ ...d, own: [...d.own, { id, name: name.trim() || 'My playlist', songIds: firstSong ? [firstSong] : [], style: d.own.length }] }));
      return id;
    },
    rename: (id, name) => write((d) => ({ ...d, own: d.own.map((o) => (o.id === id ? { ...o, name: name.trim() || o.name } : o)) })),
    remove: (id) => {
      if (id === FAVORITES_ID) return;
      if (defaultPlaylists.some((p) => p.id === id)) write((d) => ({ ...d, hidden: [...new Set([...d.hidden, id])] }));
      else write((d) => ({ ...d, own: d.own.filter((o) => o.id !== id) }));
    },
    restoreDefaults: () => write((d) => ({ ...d, hidden: [] })),
    inList: (id, songId) => (id === FAVORITES_ID ? data.favSongs.includes(songId) : !!data.own.find((o) => o.id === id)?.songIds.includes(songId)),
    toggleInList: (id, songId) => {
      if (id === FAVORITES_ID) return api.toggleFavSong(songId);
      write((d) => ({ ...d, own: d.own.map((o) => (o.id === id ? { ...o, songIds: toggle(o.songIds, songId) } : o)) }));
    },
    removeFromList: (id, songId) => {
      if (id === FAVORITES_ID) return write((d) => ({ ...d, favSongs: d.favSongs.filter((x) => x !== songId) }));
      write((d) => ({ ...d, own: d.own.map((o) => (o.id === id ? { ...o, songIds: o.songIds.filter((x) => x !== songId) } : o)) }));
    },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
