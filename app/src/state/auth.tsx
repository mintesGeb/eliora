import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { SIGN_IN_REQUIRED, SIGN_IN_SKIPPABLE, SUPABASE_KEY, SUPABASE_URL } from '@/config';

/**
 * Parent accounts. Only grown-ups have accounts: a parent signs in with their email and a
 * one-time code (no password to forget). Children never sign in and nothing about a child is
 * stored; Kid mode lives inside the parent's account.
 */
let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

type Auth = {
  /** False when this build runs without accounts (the claude.ai preview). */
  enabled: boolean;
  ready: boolean;
  session: Session | null;
  email: string | null;
  /** The parent chose "Not now" on the sign-in screen (testing only, see SIGN_IN_SKIPPABLE). */
  skipped: boolean;
  skip: () => void;
  /** Emails a one-time sign-in code. Creates the parent's account on first use. */
  sendCode: (email: string) => Promise<string | null>;
  /** Checks the code; on success the parent is signed in. Returns an error message or null. */
  verifyCode: (email: string, code: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  /** Deletes the parent's account and everything stored with it. */
  deleteAccount: () => Promise<string | null>;
};

const SKIP_KEY = 'eliora.auth.skipped.v1';
const Ctx = createContext<Auth | null>(null);
export const useAuth = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
};

const friendly = (msg: string | undefined) => {
  if (!msg) return 'Something went wrong. Please try again.';
  if (/rate limit|too many|security purposes/i.test(msg)) return 'Too many codes were sent just now. Please wait a minute and try again.';
  if (/expired|invalid/i.test(msg)) return "That code didn't work. Check it, or send a new one.";
  if (/network|fetch/i.test(msg)) return "Can't reach Eliora right now. Check your internet connection.";
  return msg;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!SIGN_IN_REQUIRED);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (!SIGN_IN_REQUIRED) return;
    const sb = supabase();
    Promise.all([
      sb.auth.getSession().then(({ data }) => setSession(data.session)),
      AsyncStorage.getItem(SKIP_KEY).then((v) => setSkipped(SIGN_IN_SKIPPABLE && v === '1')),
    ]).finally(() => setReady(true));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    // Keep the session fresh only while the app is on screen (Supabase's advice for React Native).
    const appSub = Platform.OS === 'web' ? null : AppState.addEventListener('change', (st) => {
      if (st === 'active') sb.auth.startAutoRefresh(); else sb.auth.stopAutoRefresh();
    });
    return () => { sub.subscription.unsubscribe(); appSub?.remove(); };
  }, []);

  const value = useMemo<Auth>(() => ({
    enabled: SIGN_IN_REQUIRED,
    ready,
    session,
    email: session?.user.email ?? null,
    skipped,
    skip: () => { setSkipped(true); AsyncStorage.setItem(SKIP_KEY, '1').catch(() => {}); },
    sendCode: async (email) => {
      const { error } = await supabase().auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
      return error ? friendly(error.message) : null;
    },
    verifyCode: async (email, code) => {
      const { error } = await supabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: 'email' });
      return error ? friendly(error.message) : null;
    },
    signOut: async () => { await supabase().auth.signOut(); },
    deleteAccount: async () => {
      const { error } = await supabase().rpc('delete_my_account');
      if (error) return friendly(error.message);
      await supabase().auth.signOut();
      return null;
    },
  }), [ready, session, skipped]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
