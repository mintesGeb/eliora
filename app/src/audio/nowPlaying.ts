import { useEffect, useRef } from 'react';
import type { AudioPlayer } from 'expo-audio';

/**
 * One recording at a time across the whole app. When a player starts, the one that was playing
 * before pauses (keeping its place), e.g. tapping "Now sing" from a narration and playing the
 * song pauses the narration; going back shows it paused where it was.
 */
let current: AudioPlayer | null = null;

export function useOnlyOnePlaying(player: AudioPlayer, playing: boolean) {
  const me = useRef(player); me.current = player;
  useEffect(() => {
    if (!playing) return;
    if (current && current !== me.current) {
      try { current.pause(); } catch {}
    }
    current = me.current;
  }, [playing, player]);
  // A player that goes away stops being the current one.
  useEffect(() => () => { if (current === me.current) current = null; }, [player]);
}
