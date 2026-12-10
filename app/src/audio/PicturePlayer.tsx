import { Ionicons } from '@expo/vector-icons';
import { useOnlyOnePlaying } from '@/audio/nowPlaying';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, type AudioPlayer, type AudioSource } from 'expo-audio';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import type { AudioRef, Story } from '@/content/types';
import type { Img } from '@/content/assets';
import { F, R, Tap, useTheme } from '@/ui/theme';
import { ViewSwitch } from './ViewSwitch';
import { PictureFrame } from './PictureFrame';
import { LightsOut } from './LightsOut';
import { useLibrary } from '@/state/library';
import { useListenMode } from '@/state/listenMode';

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

const clock = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/** Thin progress track; tap anywhere on it to jump there. */
export function Progress({ current, duration, onSeek }: { current: number; duration: number; onSeek?: (s: number) => void }) {
  const { c } = useTheme();
  const [w, setW] = useState(1);
  const frac = duration > 0 ? Math.min(1, current / duration) : 0;
  return (
    <View style={{ alignSelf: 'stretch', marginTop: 18 }}>
      <Pressable
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onPress={(e) => duration > 0 && onSeek?.((e.nativeEvent.locationX / w) * duration)}
        style={{ height: 24, justifyContent: 'center' }}
      >
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.cardHi }}>
          <View style={{ width: `${frac * 100}%`, height: 6, borderRadius: 3, backgroundColor: c.accent }} />
        </View>
        <View style={{ position: 'absolute', left: Math.max(0, frac * w - 8), width: 16, height: 16, borderRadius: 8, backgroundColor: c.accent }} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
        <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 12 }}>{clock(current)}</Text>
        <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 12 }}>{clock(duration)}</Text>
      </View>
    </View>
  );
}

export function SleepChip({ mins, onPress, inline }: { mins: number; onPress: () => void; inline?: boolean }) {
  const { c } = useTheme();
  return (
    <Tap onPress={onPress} label="Sleep timer" style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'center', height: 40, paddingHorizontal: 16, borderRadius: R.pill, backgroundColor: mins ? c.accentSoft : c.card, borderWidth: 1, borderColor: c.border, marginTop: inline ? 0 : 18 }}>
      <Ionicons name="moon" size={16} color={mins ? c.accent : c.dim} />
      <Text style={{ color: mins ? c.accent : c.dim, fontFamily: F.bold, fontSize: 14, marginLeft: 8 }}>{mins ? `Sleep in ${mins} min` : 'Sleep timer'}</Text>
    </Tap>
  );
}

/**
 * Audio + still pictures. Pictures change like turning pages, spread evenly across
 * the audio. Never video, never animation (design principle 0b).
 */
export function PicturePlayer({ source, pictures, story, title, subtitle, onFinish, onStart, missingAudioNote, sampleSeconds, autoPlay, resumeId, onProgress, edge, pageAt }: {
  /** Which picture shows at a point (0..1) of the recording; default spreads them evenly. */
  pageAt?: (share: number) => number;
  source: AudioRef;
  pictures: Img[];
  story?: Story;
  title: string;
  subtitle?: string;
  onFinish?: () => void;
  onStart?: () => void;
  missingAudioNote?: string;
  /** Sample switch: stop after this many seconds (null = play it all). */
  sampleSeconds?: number | null;
  /** Start playing as soon as the audio is ready (used by the bedtime routine between steps). */
  autoPlay?: boolean;
  /** Remember where this recording was paused under this id, and offer to continue from there. */
  resumeId?: string;
  /** Playback position, for a page that shows the song's words elsewhere (LyricsSection). */
  onProgress?: (current: number, duration: number) => void;
  /** Picture full width with square corners (the page has 20px side padding). */
  edge?: boolean;
}) {
  const { c } = useTheme();
  const player = useAudioPlayer((source ?? null) as AudioSource);
  const status = useAudioPlayerStatus(player);
  useOnlyOnePlaying(player, status.playing);
  const sleep = useSleepTimer(() => fadeOutAndPause(player));
  const { width } = useWindowDimensions();
  const W = Math.min(width, 560) - 40;

  useEffect(() => { configureAudio(); }, []);
  useEffect(() => {
    if (!source) return;
    try { player.setActiveForLockScreen(true, { title, artist: 'Eliora', albumTitle: subtitle }); } catch {}
  }, [player, source, title]);
  useEffect(() => { if (status.didJustFinish) onFinish?.(); }, [status.didJustFinish]);
  const lib = useLibrary();
  const [saved] = useState(() => (resumeId ? { t: lib.resumeAt(resumeId), d: lib.savedLength(resumeId) } : null));
  // Offer to continue only once the length is known and matches the one the place was saved
  // against: a recording replaced by a shorter or longer one makes the old place meaningless.
  const sameRecording = !!saved?.d && status.duration > 0 && Math.abs(saved.d - status.duration) < 3;
  const resumeFrom = saved?.t != null && sameRecording ? saved.t : null;
  const [offerResume, setOfferResume] = useState(saved?.t != null);
  const lastSaved = useRef(0);
  useEffect(() => {
    if (!resumeId || !source || !status.duration) return;
    if (status.didJustFinish) { lib.clearPosition(resumeId); return; }
    if (status.currentTime > 0 && Math.abs(status.currentTime - lastSaved.current) >= 5) {
      lastSaved.current = status.currentTime;
      lib.savePosition(resumeId, status.currentTime, status.duration);
      if (offerResume && status.playing) setOfferResume(false);
    }
  }, [Math.floor(status.currentTime), status.didJustFinish]);
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!autoPlay || !source || autoStarted.current || !status.isLoaded) return;
    autoStarted.current = true;
    onStart?.();
    player.play();
  }, [autoPlay, source, status.isLoaded]);
  const [sampled, setSampled] = useState(false);
  const [dark, setDark] = useState(false);
  const listen = useListenMode();
  useEffect(() => { onProgress?.(status.currentTime, status.duration); }, [Math.floor(status.currentTime * 2), status.duration]);
  useEffect(() => {
    if (sampleSeconds && status.playing && status.currentTime >= sampleSeconds) { fadeOutAndPause(player, 2500); setSampled(true); }
  }, [status.currentTime]);

  const page = pictures.length && status.duration > 0
    ? (pageAt ? pageAt(status.currentTime / status.duration) : Math.min(pictures.length - 1, Math.floor((status.currentTime / status.duration) * pictures.length)))
    : 0;

  const toggle = () => {
    if (!source) return;
    if (status.playing) player.pause();
    else { onStart?.(); if (status.didJustFinish || (sampleSeconds && status.currentTime >= sampleSeconds)) player.seekTo(0); setSampled(false); player.play(); }
  };
  const skip = (d: number) => source && player.seekTo(Math.max(0, Math.min(status.duration || 0, status.currentTime + d)));

  const side = (icon: 'play-back' | 'play-forward', d: number, label: string) => (
    <Tap onPress={() => skip(d)} disabled={!source} label={label} style={{ width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card, borderWidth: 1, borderColor: c.border }}>
      <Ionicons name={icon} size={22} color={c.text} />
      <Text style={{ color: c.dim, fontFamily: F.heavy, fontSize: 9, marginTop: -1 }}>15</Text>
    </Tap>
  );

  return (
    <View style={{ alignItems: 'center', alignSelf: 'center', width: W }}>
      {edge ? (
        <View style={{ marginHorizontal: -20 }}><PictureFrame pictures={pictures} index={page} width={Math.min(width, 640)} story={story} edge /></View>
      ) : (
        <PictureFrame pictures={pictures} index={page} width={W} story={story} />
      )}
      {listen.canChange && pictures.length ? (
        <View style={{ marginTop: 14 }}>
          <ViewSwitch hasWords={false} value={listen.on ? 'listen' : 'picture'} onChange={(v) => listen.set(v === 'listen')} />
        </View>
      ) : null}
      <Text style={{ color: c.text, fontFamily: F.black, fontSize: 26, lineHeight: 31, marginTop: 14, textAlign: 'center' }}>{title}</Text>
      {subtitle ? <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 15, marginTop: 2, textAlign: 'center' }}>{subtitle}</Text> : null}

      {source ? (
        <Progress current={status.currentTime} duration={status.duration} onSeek={(s) => player.seekTo(s)} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, backgroundColor: c.accentSoft, borderRadius: R.md, padding: 12 }}>
          <Ionicons name="time-outline" size={18} color={c.accent} />
          <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 14, marginLeft: 8, flexShrink: 1 }}>{missingAudioNote ?? 'The recording for this one is coming soon.'}</Text>
        </View>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16 }}>
        {side('play-back', -15, 'Back 15 seconds')}
        <Tap onPress={toggle} disabled={!source} label={status.playing ? 'Pause' : 'Play'} style={{ marginHorizontal: 26 }}>
          <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', shadowColor: c.accent, shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } }}>
            <Ionicons name={status.playing ? 'pause' : 'play'} size={42} color={c.accentText} style={{ marginLeft: status.playing ? 0 : 5 }} />
          </View>
        </Tap>
        {side('play-forward', 15, 'Forward 15 seconds')}
      </View>
      {offerResume && resumeFrom !== null && !status.playing ? (
        <Tap label="Continue where you stopped" onPress={() => { player.seekTo(resumeFrom); setOfferResume(false); onStart?.(); player.play(); }}
          style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, height: 44, paddingHorizontal: 18, borderRadius: R.pill, backgroundColor: c.accentSoft }}>
          <Ionicons name="play-forward-circle" size={20} color={c.accent} />
          <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 15, marginLeft: 8 }}>Continue from {Math.floor(resumeFrom / 60)}:{String(Math.floor(resumeFrom % 60)).padStart(2, '0')}</Text>
        </Tap>
      ) : null}
      {sampled ? (
        <Text style={{ color: c.accent, fontFamily: F.bold, fontSize: 14, marginTop: 14, textAlign: 'center' }}>That was a sample. The full story comes with the book or the story PDF.</Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', marginTop: 18, gap: 10 }}>
        <SleepChip inline mins={sleep.mins} onPress={sleep.cycle} />
        {source ? (
          <Tap onPress={() => setDark(true)} label="Lights out" style={{ flexDirection: 'row', alignItems: 'center', height: 40, paddingHorizontal: 16, borderRadius: R.pill, backgroundColor: c.card, borderWidth: 1, borderColor: c.border }}>
            <Ionicons name="moon-outline" size={16} color={c.dim} />
            <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 14, marginLeft: 8 }}>Lights out</Text>
          </Tap>
        ) : null}
      </View>
      <LightsOut visible={dark} playing={status.playing} title={title} onToggle={toggle} onClose={() => setDark(false)} />
    </View>
  );
}
