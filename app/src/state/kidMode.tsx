import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase, useAuth } from './auth';

/**
 * Kid mode: the parent turns it on from their side of the app; the app becomes a safe space
 * for the child, and only the parent's passcode turns it off again.
 *
 * Nothing about the child is collected. The parent's choices (which stories, book pages, bedtime
 * stop) and the hashed passcode are saved with the parent's account, so they follow the parent to
 * a new phone; whether Kid mode is on right now stays on this device.
 */
export type KidSettings = {
  /** 'all' = every released story and song; 'picked' = only the parent's hand-picked stories. */
  shelf: 'all' | 'picked';
  picked: string[]; // story ids
  /** Let kids turn the pages of the printed books. */
  bookPages: boolean;
  /** Listen mode: stories and songs play without pictures (a calm, still screen). */
  listenOnly: boolean;
  /** Story time ends after this many minutes in kid mode (0 = no limit), with a goodnight screen. */
  stopAfterMins: number;
};

type State = {
  enabled: boolean;
  hasPasscode: boolean;
  settings: KidSettings;
  /** True once the bedtime stop has been reached; story time pauses until a parent continues. */
  timeUp: boolean;
  ready: boolean;
};

type Api = State & {
  setPasscode: (pin: string) => void;
  checkPasscode: (pin: string) => boolean;
  turnOn: () => void;
  /** Turns kid mode off; the caller must have checked the passcode first. */
  turnOff: () => void;
  update: (s: Partial<KidSettings>) => void;
  continueStoryTime: () => void;
};

const DEFAULTS: KidSettings = { shelf: 'all', picked: [], bookPages: true, listenOnly: false, stopAfterMins: 0 };
const KEY = 'eliora.kidmode.v1';

// Not a secret store, just enough that the passcode isn't sitting in plain text on the device.
const hash = (s: string) => {
  let h = 5381;
  for (const ch of `eliora:${s}`) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  return String(h >>> 0);
};

const Ctx = createContext<Api | null>(null);
export const useKidMode = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKidMode outside KidModeProvider');
  return v;
};

export function KidModeProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [pinHash, setPinHash] = useState<string | null>(null);
  const [settings, setSettings] = useState<KidSettings>(DEFAULTS);
  const [timeUp, setTimeUp] = useState(false);
  const [ready, setReady] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (!v) return;
        const d = JSON.parse(v);
        setEnabled(!!d.enabled);
        setPinHash(d.pinHash ?? null);
        setSettings({ ...DEFAULTS, ...(d.settings ?? {}) });
        if (d.enabled) setStartedAt(Date.now());
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Parent account sync: on sign-in, the account's saved choices win; a new account takes this
  // device's choices. Each change is saved back. Failures are ignored (the device copy still works).
  const auth = useAuth();
  const userId = auth.session?.user.id ?? null;
  const synced = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !userId || synced.current === userId) return;
    synced.current = userId;
    supabase().from('parent_settings').select('kid_settings, passcode_hash').eq('user_id', userId).maybeSingle()
      .then(({ data, error }) => {
        if (error) return;
        if (data) {
          const nextSettings = { ...DEFAULTS, ...(data.kid_settings ?? {}) };
          const nextPin = data.passcode_hash ?? pinHash;
          setSettings(nextSettings); setPinHash(nextPin);
          save({ settings: nextSettings, pinHash: nextPin });
        } else push(settings, pinHash);
      });
  }, [ready, userId]);
  const push = (s: KidSettings, pin: string | null) => {
    if (!userId) return;
    supabase().from('parent_settings')
      .upsert({ user_id: userId, kid_settings: s, passcode_hash: pin, updated_at: new Date().toISOString() })
      .then(() => {});
  };

  const save = (next: { enabled?: boolean; pinHash?: string | null; settings?: KidSettings }) => {
    const data = { enabled: next.enabled ?? enabled, pinHash: next.pinHash !== undefined ? next.pinHash : pinHash, settings: next.settings ?? settings };
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  };

  // Bedtime stop: counts from when kid mode was turned on (or the app reopened in kid mode).
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!enabled || !settings.stopAfterMins || !startedAt || timeUp) return;
    const left = startedAt + settings.stopAfterMins * 60_000 - Date.now();
    timer.current = setTimeout(() => setTimeUp(true), Math.max(0, left));
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [enabled, settings.stopAfterMins, startedAt, timeUp]);

  const api: Api = {
    enabled,
    hasPasscode: !!pinHash,
    settings,
    timeUp,
    ready,
    setPasscode: (pin) => { const h = hash(pin); setPinHash(h); save({ pinHash: h }); push(settings, h); },
    checkPasscode: (pin) => !!pinHash && hash(pin) === pinHash,
    turnOn: () => { setEnabled(true); setTimeUp(false); setStartedAt(Date.now()); save({ enabled: true }); },
    turnOff: () => { setEnabled(false); setTimeUp(false); setStartedAt(null); save({ enabled: false }); },
    update: (s) => { const next = { ...settings, ...s }; setSettings(next); save({ settings: next }); push(next, pinHash); },
    continueStoryTime: () => { setTimeUp(false); setStartedAt(Date.now()); },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
