import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { SIGN_IN_REQUIRED } from '@/config';
import { itemKey, seeAllOn, setRemoteStatus, setSeeAll, type StatusRow } from '@/content/releaseControl';
import { supabase, useAuth } from './auth';

/**
 * Admin mode. Release settings (which stories and songs are out) come from the database, so an
 * admin can change them from the app and every family sees the change on their next launch or
 * within a few minutes, with no app update. Admins also get "See everything" (unlock all content
 * on their own phone) and the Parents list. Who is an admin is decided by the database
 * (public.admins), never by the app.
 */
type User = { id: string; email: string; created_at: string; last_sign_in_at: string | null; is_admin: boolean };
type Api = {
  ready: boolean;
  /** Changes when release settings or See everything change at startup, to redraw every screen. */
  version: number;
  isAdmin: boolean;
  seeAll: boolean;
  setSeeAllOn: (on: boolean) => void;
  status: Record<string, StatusRow>;
  setStatus: (kind: 'story' | 'song', slug: string, state: 'available' | 'comingSoon', date?: string | null) => Promise<string | null>;
  resetStatus: (kind: 'story' | 'song', slug: string) => Promise<string | null>;
  listUsers: () => Promise<{ users: User[]; error: string | null }>;
  setAdmin: (id: string, make: boolean) => Promise<string | null>;
  deleteUser: (id: string) => Promise<string | null>;
};

const Ctx = createContext<Api | null>(null);
export const useAdmin = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAdmin outside AdminProvider');
  return v;
};

const CACHE = 'eliora.content-status.v1';
const SEE_ALL = 'eliora.admin.see-all.v1';
const REFRESH_MS = 3 * 60 * 1000;

/**
 * Redraw this screen whenever release settings change (an admin made a story or song available or
 * coming soon), so lists like Keep listening and Favorites never show something that won't open.
 */
export const useReleases = () => useAdmin().status;

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const [ready, setReady] = useState(!SIGN_IN_REQUIRED);
  const [version, setVersion] = useState(0);
  const [status, setStatusMap] = useState<Record<string, StatusRow>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [seeAll, setSeeAllState] = useState(false);

  const apply = (rows: StatusRow[]) => {
    setRemoteStatus(rows);
    setStatusMap(Object.fromEntries(rows.map((r) => [r.item_id, r])));
  };
  const fetchStatus = async (): Promise<StatusRow[] | null> => {
    const { data, error } = await supabase().from('content_status').select('item_id, state, release_date');
    if (error || !data) return null;
    AsyncStorage.setItem(CACHE, JSON.stringify(data)).catch(() => {});
    return data as StatusRow[];
  };

  // Startup: the saved copy first (works offline), then the latest from the database (up to 2.5 s).
  useEffect(() => {
    if (!SIGN_IN_REQUIRED) return;
    let done = false;
    const finish = () => { if (!done) { done = true; setReady(true); } };
    AsyncStorage.getItem(CACHE).then((v) => { if (v) apply(JSON.parse(v)); }).catch(() => {});
    const timer = setTimeout(finish, 2500);
    fetchStatus().then((rows) => { if (rows) { apply(rows); if (done) setVersion((n) => n + 1); } finish(); clearTimeout(timer); });
    // Keep fresh while the app is open; new values show as screens redraw.
    const tick = setInterval(() => { fetchStatus().then((rows) => rows && apply(rows)); }, REFRESH_MS);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') fetchStatus().then((rows) => rows && apply(rows)); });
    return () => { clearTimeout(timer); clearInterval(tick); sub.remove(); };
  }, []);

  // Admin role, from the database; See everything only ever applies to admins.
  useEffect(() => {
    if (!auth.session) { setIsAdmin(false); if (seeAllOn()) { setSeeAll(false); setSeeAllState(false); setVersion((n) => n + 1); } return; }
    supabase().rpc('is_admin').then(({ data }) => {
      const admin = data === true;
      setIsAdmin(admin);
      if (!admin) return;
      AsyncStorage.getItem(SEE_ALL).then((v) => { if (v === '1') { setSeeAll(true); setSeeAllState(true); setVersion((n) => n + 1); } }).catch(() => {});
    });
  }, [auth.session?.user.id]);

  const afterWrite = async (error: { message: string } | null) => {
    if (error) return /row-level security|permission/i.test(error.message) ? 'Only admins can change this.' : error.message;
    const rows = await fetchStatus();
    if (rows) apply(rows);
    return null;
  };

  const value: Api = {
    ready, version, isAdmin, seeAll, status,
    setSeeAllOn: (on) => {
      if (!isAdmin) return;
      setSeeAll(on); setSeeAllState(on); setVersion((n) => n + 1);
      AsyncStorage.setItem(SEE_ALL, on ? '1' : '0').catch(() => {});
    },
    setStatus: async (kind, slug, state, date = null) => {
      const { error } = await supabase().from('content_status').upsert({
        item_id: itemKey(kind, slug), state, release_date: state === 'comingSoon' ? date || null : null,
        updated_at: new Date().toISOString(), updated_by: auth.session?.user.id ?? null,
      });
      return afterWrite(error);
    },
    resetStatus: async (kind, slug) => {
      const { error } = await supabase().from('content_status').delete().eq('item_id', itemKey(kind, slug));
      return afterWrite(error);
    },
    listUsers: async () => {
      const { data, error } = await supabase().rpc('admin_list_users');
      return { users: (data as User[]) ?? [], error: error?.message ?? null };
    },
    setAdmin: async (id, make) => {
      const { error } = await supabase().rpc('admin_set_admin', { target: id, make });
      return error?.message ?? null;
    },
    deleteUser: async (id) => {
      const { error } = await supabase().rpc('admin_delete_user', { target: id });
      return error?.message ?? null;
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
