import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

/**
 * Kid mode: the parent turns it on from their side of the app; the app becomes a safe space
 * for the child, and only the parent's passcode turns it off again.
 *
 * Everything here stays on this device. Nothing about the child is collected or sent anywhere.
 * When parent accounts arrive, these settings can sync with the parent's account.
 */
export type KidSettings = {
  /** 'all' = every released story and song; 'picked' = only the parent's hand-picked stories. */
  shelf: 'all' | 'picked';
  picked: string[]; // story ids
  /** Let kids turn the pages of the printed books. */
  bookPages: boolean;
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

const DEFAULTS: KidSettings = { shelf: 'all', picked: [], bookPages: true, stopAfterMins: 0 };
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
    setPasscode: (pin) => { const h = hash(pin); setPinHash(h); save({ pinHash: h }); },
    checkPasscode: (pin) => !!pinHash && hash(pin) === pinHash,
    turnOn: () => { setEnabled(true); setTimeUp(false); setStartedAt(Date.now()); save({ enabled: true }); },
    turnOff: () => { setEnabled(false); setTimeUp(false); setStartedAt(null); save({ enabled: false }); },
    update: (s) => { const next = { ...settings, ...s }; setSettings(next); save({ settings: next }); },
    continueStoryTime: () => { setTimeUp(false); setStartedAt(Date.now()); },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
