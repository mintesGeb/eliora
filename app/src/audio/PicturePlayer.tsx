import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioPlayer, type AudioSource } from 'expo-audio';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { AudioRef } from '@/content/types';
import { useTheme } from '@/ui/theme';
import { PictureFrame } from './PictureFrame';

/** Background playback, silent switch ignored, keep playing with the screen off. */
export async function configureAudio() {
  await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
}

const SLEEP_STEPS = [0, 10, 20, 30, 45]; // minutes

/** Gentle end: lower the volume over a few seconds, then pause (and restore volume for next time). */
export function fadeOutAndPause(player: AudioPlayer, ms = 8000) {
  const steps = 16;
  const start = player.volume ?? 1;
  let i = 0;
  const t = setInterval(() => {
    i += 1;
    try { player.volume = Math.max(0, start * (1 - i / steps)); } catch {}
    if (i >= steps) {
      clearInterval(t);
      try { player.pause(); player.volume = start; } catch {}
    }
  }, ms / steps);
}

export function useSleepTimer(onSleep: () => void) {
  const [mins, setMins] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (mins > 0) timer.current = setTimeout(() => { onSleep(); setMins(0); }, mins * 60_000);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [mins]);
  const cycle = () => setMins((m) => SLEEP_STEPS[(SLEEP_STEPS.indexOf(m) + 1) % SLEEP_STEPS.length]);
  return { mins, cycle };
}

/**
 * Audio + still pictures. Pictures change like turning pages, spread evenly across
 * the audio. Never video, never animation (design principle 0b).
 */
export function PicturePlayer({ source, pictures, title, subtitle, onFinish, onStart, missingAudioNote }: {
  source: AudioRef;
  pictures: number[];
  title: string;
  subtitle?: string;
  onFinish?: () => void;
  onStart?: () => void;
  missingAudioNote?: string;
}) {
  const { c } = useTheme();
  const player = useAudioPlayer((source ?? null) as AudioSource);
  const status = useAudioPlayerStatus(player);
  const sleep = useSleepTimer(() => fadeOutAndPause(player));
  const { width } = useWindowDimensions();

  useEffect(() => { configureAudio(); }, []);
  useEffect(() => {
    if (!source) return;
    try { player.setActiveForLockScreen(true, { title, artist: 'Eliora', albumTitle: subtitle }); } catch {}
  }, [player, source, title]);
  useEffect(() => { if (status.didJustFinish) onFinish?.(); }, [status.didJustFinish]);

  const page = pictures.length && status.duration > 0
    ? Math.min(pictures.length - 1, Math.floor((status.currentTime / status.duration) * pictures.length))
    : 0;

  const toggle = () => {
    if (!source) return;
    if (status.playing) player.pause();
    else { onStart?.(); if (status.didJustFinish) player.seekTo(0); player.play(); }
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <PictureFrame pictures={pictures} index={page} width={width - 32} />
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '700', marginTop: 12, textAlign: 'center' }}>{title}</Text>
      {subtitle ? <Text style={{ color: c.dim, fontSize: 15 }}>{subtitle}</Text> : null}
      {!source ? (
        <Text style={{ color: c.accent, marginTop: 12, textAlign: 'center' }}>{missingAudioNote ?? 'The recording for this one is coming soon.'}</Text>
      ) : null}
      <Pressable
        accessibilityLabel={status.playing ? 'Pause' : 'Play'}
        onPress={toggle}
        disabled={!source}
        style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', marginTop: 16, opacity: source ? 1 : 0.4 }}
      >
        <Text style={{ fontSize: 44, color: c.accentText }}>{status.playing ? '❚❚' : '▶'}</Text>
      </Pressable>
      <Pressable onPress={sleep.cycle} style={{ minHeight: 52, justifyContent: 'center', marginTop: 8 }}>
        <Text style={{ color: c.dim, fontSize: 17 }}>🌙 Sleep timer: {sleep.mins ? `${sleep.mins} min` : 'off'}</Text>
      </Pressable>
    </View>
  );
}
