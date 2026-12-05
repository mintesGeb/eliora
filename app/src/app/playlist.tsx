import { Stack } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus, type AudioSource } from 'expo-audio';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { configureAudio, fadeOutAndPause, useSleepTimer } from '@/audio/PicturePlayer';
import { PictureFrame } from '@/audio/PictureFrame';
import { isPlayable, picturesFor, songs } from '@/content/registry';
import { BigButton, P, Screen, useTheme } from '@/ui/theme';

/**
 * Speaker playlist: audio-only queue of every released song that has audio.
 * Plays the queue once and ends with a goodnight (repeat is off by default, for bedtime).
 * Next/previous, optional repeat, sleep timer with a gentle fade, background + lock-screen playback.
 */
export default function Playlist() {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const queue = useMemo(() => songs.filter((g) => isPlayable(g.release) && g.audio), []);
  const [i, setI] = useState(0);
  const [repeat, setRepeat] = useState<'off' | 'all' | 'one'>('off');
  const [done, setDone] = useState(false);
  const wantPlay = useRef(false);
  const current = queue[i];
  const player = useAudioPlayer((current?.audio ?? null) as AudioSource);
  const status = useAudioPlayerStatus(player);
  const sleep = useSleepTimer(() => fadeOutAndPause(player));

  useEffect(() => { configureAudio(); }, []);
  useEffect(() => {
    if (!current) return;
    player.replace(current.audio as AudioSource);
    try { player.setActiveForLockScreen(true, { title: current.title, artist: 'Eliora' }); } catch {}
    if (wantPlay.current) player.play();
  }, [i]);
  const go = (n: number) => { wantPlay.current = true; setDone(false); if (n === i) { player.seekTo(0); player.play(); } else setI(n); };
  useEffect(() => {
    if (!status.didJustFinish) return;
    if (repeat === 'one') { player.seekTo(0); player.play(); }
    else if (i < queue.length - 1) go(i + 1);
    else if (repeat === 'all') go(0);
    else { wantPlay.current = false; setDone(true); }
  }, [status.didJustFinish]);

  if (!queue.length) {
    return (
      <Screen style={{ padding: 16 }}>
        <Stack.Screen options={{ title: 'Speaker playlist' }} />
        <P>The song recordings are on their way. They'll appear here as soon as they're ready.</P>
      </Screen>
    );
  }

  const ctl = (label: string, onPress: () => void) => (
    <Pressable onPress={onPress} style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', margin: 8 }}>
      <Text style={{ fontSize: 30, color: c.accentText }}>{label}</Text>
    </Pressable>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Speaker playlist' }} />
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View style={{ alignItems: 'center' }}>
            <PictureFrame pictures={picturesFor(current.storyId).slice(0, 1)} index={0} width={width - 32} />
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '700', marginTop: 10 }}>{current.title}</Text>
            <View style={{ flexDirection: 'row' }}>
              {ctl('⏮', () => go((i - 1 + queue.length) % queue.length))}
              {ctl(status.playing ? '❚❚' : '▶', () => (status.playing ? (wantPlay.current = false, player.pause()) : done ? go(0) : (wantPlay.current = true, player.play())))}
              {ctl('⏭', () => go((i + 1) % queue.length))}
            </View>
            {done ? <P>That's all the songs for tonight. Goodnight! 🌙</P> : null}
            <BigButton label={`🔁 Repeat: ${repeat === 'off' ? 'off (stops after the last song)' : repeat === 'all' ? 'all songs' : 'this song'}`} onPress={() => setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')} />
            <BigButton label={`🌙 Sleep timer: ${sleep.mins ? `${sleep.mins} min` : 'off'}`} onPress={sleep.cycle} />
          </View>
        }
        data={queue}
        keyExtractor={(g) => g.id}
        renderItem={({ item, index }) => (
          <Pressable onPress={() => go(index)} style={{ minHeight: 56, justifyContent: 'center', borderBottomColor: c.border, borderBottomWidth: 1 }}>
            <Text style={{ color: index === i ? c.accent : c.text, fontSize: 18 }}>{index + 1}. {item.title}</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}
