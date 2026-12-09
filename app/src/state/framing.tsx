import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { SIGN_IN_REQUIRED } from '@/config';
import { storyCoversFull } from '@/content/generated/covers';
import { supabase } from './auth';

/**
 * Where each story's picture sits in its frame (0 = show the top, 1 = the bottom), set by an admin
 * in Admin -> Picture framing and kept in the database (public.cover_framing), so every family
 * sees the change within a few minutes, with no app update. Stories nobody has framed use the
 * default from scripts/cover_picks.json.
 */
type Api = {
  framing: Record<string, number>;
  /** Where this story's picture sits: the admin's setting, else the default. */
  focusFor: (slug: string) => number;
  setFraming: (slug: string, y: number) => Promise<string | null>;
  resetFraming: (slug: string) => Promise<string | null>;
};

const Ctx = createContext<Api | null>(null);
const CACHE = 'eliora.cover-framing.v1';
const REFRESH_MS = 3 * 60 * 1000;

const defaultFocus = (slug: string) => storyCoversFull[slug]?.y ?? 0;

export const useFraming = (): Api =>
  useContext(Ctx) ?? { framing: {}, focusFor: defaultFocus, setFraming: async () => 'Not ready', resetFraming: async () => 'Not ready' };

type Row = { story_id: string; focus_y: number };

export function FramingProvider({ children }: { children: React.ReactNode }) {
  const [framing, setMap] = useState<Record<string, number>>({});
  const apply = (rows: Row[]) => setMap(Object.fromEntries(rows.map((r) => [r.story_id, r.focus_y])));
  const fetchRows = async (): Promise<Row[] | null> => {
    const { data, error } = await supabase().from('cover_framing').select('story_id, focus_y');
    if (error || !data) return null;
    AsyncStorage.setItem(CACHE, JSON.stringify(data)).catch(() => {});
    return data as Row[];
  };

  // The saved copy first (works offline), then the latest; kept fresh while the app is open.
  useEffect(() => {
    if (!SIGN_IN_REQUIRED) return;
    AsyncStorage.getItem(CACHE).then((v) => { if (v) apply(JSON.parse(v)); }).catch(() => {});
    fetchRows().then((rows) => rows && apply(rows));
    const tick = setInterval(() => { fetchRows().then((rows) => rows && apply(rows)); }, REFRESH_MS);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') fetchRows().then((rows) => rows && apply(rows)); });
    return () => { clearInterval(tick); sub.remove(); };
  }, []);

  const afterWrite = async (error: { message: string } | null) => {
    if (error) {
      if (/cover_framing/.test(error.message) && /does not exist|schema cache/i.test(error.message)) return 'The framing table is not set up yet: run 0003_cover_framing.sql in Supabase.';
      return /row-level security|permission/i.test(error.message) ? 'Only admins can change this.' : error.message;
    }
    const rows = await fetchRows();
    if (rows) apply(rows);
    return null;
  };

  const value: Api = {
    framing,
    focusFor: (slug) => framing[slug] ?? defaultFocus(slug),
    setFraming: async (slug, y) => {
      const focus_y = Math.round(Math.min(1, Math.max(0, y)) * 1000) / 1000;
      const before = framing[slug];
      setMap((m) => ({ ...m, [slug]: focus_y })); // show it straight away; the database confirms
      const { error } = await supabase().from('cover_framing').upsert({ story_id: slug, focus_y, updated_at: new Date().toISOString() });
      const msg = await afterWrite(error);
      // Not saved: put back what was there, so the screen doesn't claim it was set.
      if (msg) setMap((m) => { const n = { ...m }; if (before === undefined) delete n[slug]; else n[slug] = before; return n; });
      return msg;
    },
    resetFraming: async (slug) => {
      const before = framing[slug];
      setMap((m) => { const n = { ...m }; delete n[slug]; return n; });
      const { error } = await supabase().from('cover_framing').delete().eq('story_id', slug);
      const msg = await afterWrite(error);
      if (msg && before !== undefined) setMap((m) => ({ ...m, [slug]: before }));
      return msg;
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
