import { Stack } from 'expo-router';
import { useAudioPlayer, useAudioPlayerStatus, type AudioSource } from 'expo-audio';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { configureAudio, fadeOutAndPause, Progress, SleepChip, useSleepTimer } from '@/audio/PicturePlayer';
import { Cover } from '@/ui/cards';
import { PictureFrame } from '@/audio/PictureFrame';
import { getStory, isPlayable, picturesFor, songs } from '@/content/registry';
import { Chip, F, P, Screen, Tap, useTheme } from '@/ui/theme';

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

  const ctl = (icon: 'play-skip-back' | 'play-skip-forward' | 'play' | 'pause', onPress: () => void, big?: boolean) => (
    <Tap onPress={onPress} label={icon} style={{ width: big ? 88 : 60, height: big ? 88 : 60, borderRadius: 44, backgroundColor: big ? c.accent : c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', marginHorizontal: 14 }}>
      <Ionicons name={icon} size={big ? 38 : 24} color={big ? c.accentText : c.text} style={{ marginLeft: icon === 'play' ? 4 : 0 }} />
    </Tap>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 12, letterSpacing: 1.2, marginBottom: 12 }}>SPEAKER PLAYLIST · {i + 1} OF {queue.length}</Text>
            <PictureFrame pictures={picturesFor(current.storyId).slice(0, 1)} index={0} width={Math.min(width, 640) - 40} story={getStory(current.storyId)} />
            <Text style={{ color: c.text, fontFamily: F.black, fontSize: 24, marginTop: 14, textAlign: 'center' }}>{current.title}</Text>
            <Progress current={status.currentTime} duration={status.duration} onSeek={(s) => player.seekTo(s)} />
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
              {ctl('play-skip-back', () => go((i - 1 + queue.length) % queue.length))}
              {ctl(status.playing ? 'pause' : 'play', () => (status.playing ? (wantPlay.current = false, player.pause()) : done ? go(0) : (wantPlay.current = true, player.play())), true)}
              {ctl('play-skip-forward', () => go((i + 1) % queue.length))}
            </View>
            {done ? <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}><Ionicons name="moon" size={18} color={c.accent} /><Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 16, marginLeft: 8 }}>That's all the songs for tonight. Goodnight!</Text></View> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 18, marginBottom: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Chip icon="repeat" label={repeat === 'off' ? 'Play once' : repeat === 'all' ? 'Repeat all' : 'Repeat this song'} active={repeat !== 'off'} onPress={() => setRepeat(repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off')} />
              <SleepChip inline mins={sleep.mins} onPress={sleep.cycle} />
            </View>
          </View>
        }
        data={queue}
        keyExtractor={(g) => g.id}
        renderItem={({ item, index }) => (
          <Tap onPress={() => go(index)} label={item.title} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
            <Cover story={getStory(item.storyId)} width={52} height={52} radius={14} iconScale={0.45} />
            <Text numberOfLines={1} style={{ flex: 1, color: index === i ? c.accent : c.text, fontFamily: F.heavy, fontSize: 16, marginLeft: 14 }}>{item.title}</Text>
            {index === i && status.playing ? <Ionicons name="volume-medium" size={20} color={c.accent} /> : null}
          </Tap>
        )}
      />
    </Screen>
  );
}
