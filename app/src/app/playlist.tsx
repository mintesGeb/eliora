import { Ionicons } from '@expo/vector-icons';
import { useOnlyOnePlaying } from '@/audio/nowPlaying';
import { useAudioPlayer, useAudioPlayerStatus, type AudioSource } from 'expo-audio';
import { Stack, useLocalSearchParams } from 'expo-router';
import { usePlaylists } from '@/state/playlists';
import { playlistSongs, useKidSongFilter } from '@/ui/PlaylistParts';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { LightsOut } from '@/audio/LightsOut';
import { LyricsSection } from '@/audio/Lyrics';
import { ViewSwitch } from '@/audio/ViewSwitch';
import { PictureFrame } from '@/audio/PictureFrame';
import { useListenMode } from '@/state/listenMode';
import { configureAudio, fadeOutAndPause, Progress } from '@/audio/PicturePlayer';
import { getStory, isPlayable, songs, storyHeroImage, stories, songsForStory } from '@/content/registry';
import { sampleLimit, type AudioRef } from '@/content/types';
import { Cover } from '@/ui/cards';
import { isEvening } from '@/ui/time';
import { Chip, F, P, R, Screen, Tap, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';

type Item = { key: string; kind: 'story' | 'song'; title: string; storyId: string; audio: AudioRef; sample: number | null; lyrics?: string[] | null };
type Mode = 'songs' | 'stories';
const STOP_OPTIONS = [0, 20, 40, 60]; // minutes; 0 = play the whole list

const songItem = (g: (typeof songs)[number]): Item => ({ key: g.id, kind: 'song', title: g.title, storyId: g.storyId, audio: g.audio ?? null, sample: sampleLimit(g.release), lyrics: g.lyrics });

function buildQueue(mode: Mode): Item[] {
  if (mode === 'songs') {
    return songs
      .filter((g) => isPlayable(g.release) && g.audio)
      .map((g) => ({ key: g.id, kind: 'song', title: g.title, storyId: g.storyId, audio: g.audio ?? null, sample: sampleLimit(g.release), lyrics: g.lyrics }));
  }
  // Stories with their songs: each story's narration, then its song.
  return stories
    .filter((s) => isPlayable(s.release) && s.narration)
    .flatMap((s) => {
      const out: Item[] = [{ key: s.id, kind: 'story', title: s.title, storyId: s.id, audio: s.narration ?? null, sample: sampleLimit(s.release) }];
      const g = songsForStory(s)[0];
      if (g && isPlayable(g.release) && g.audio) out.push({ key: g.id, kind: 'song', title: g.title, storyId: s.id, audio: g.audio, sample: sampleLimit(g.release), lyrics: g.lyrics });
      return out;
    });
}

/**
 * Long listen: hands-free audio for the speaker. Songs only, or stories with their songs.
 * Plays the whole list by default; a parent can choose to stop after 20, 40 or 60 minutes
 * (it fades out gently). Lights out turns the screen almost black. Background + lock-screen playback.
 */
export default function LongListen() {
  useReleases();
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState<Mode>('songs');
  // Opened from a playlist (?list=id): play just that playlist's songs, in its order.
  const { list: listId } = useLocalSearchParams<{ list?: string }>();
  const pl = usePlaylists();
  const plist = listId ? pl.get(listId) : undefined;
  const kidFilter = useKidSongFilter();
  const queue = useMemo(
    () => (plist ? playlistSongs(plist, kidFilter).filter((g) => g.audio).map(songItem) : buildQueue(mode)),
    [mode, plist?.id, plist?.songIds.join(',')],
  );
  const [i, setI] = useState(0);
  const [loop, setLoop] = useState(false);
  const [stopAfter, setStopAfter] = useState(0);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [dark, setDark] = useState(false);
  const listen = useListenMode();
  const wantPlay = useRef(false);
  const current = queue[Math.min(i, queue.length - 1)];
  const player = useAudioPlayer((current?.audio ?? null) as AudioSource);
  const status = useAudioPlayerStatus(player);
  useOnlyOnePlaying(player, status.playing);
  const [, tick] = useState(0);

  useEffect(() => { configureAudio(); }, []);
  useEffect(() => { setI(0); setDone(false); wantPlay.current = false; player.pause(); }, [mode]);
  useEffect(() => {
    if (!current) return;
    player.replace(current.audio as AudioSource);
    try { player.setActiveForLockScreen(true, { title: current.title, artist: 'Eliora' }); } catch {}
    if (wantPlay.current) player.play();
  }, [i, mode]);

  const finish = () => { wantPlay.current = false; setDone(true); setEndsAt(null); };
  const go = (n: number) => { wantPlay.current = true; setDone(false); if (n === i) { player.seekTo(0); player.play(); } else setI(n); };
  const next = () => {
    if (i < queue.length - 1) go(i + 1);
    else if (loop) go(0);
    else finish();
  };
  useEffect(() => { if (status.didJustFinish) next(); }, [status.didJustFinish]);
  // Sample switch: an item marked as a sample moves on after its sample length.
  useEffect(() => {
    if (current?.sample && status.playing && status.currentTime >= current.sample) next();
  }, [status.currentTime]);
  // Optional stop time: fade out and finish when it's reached.
  useEffect(() => {
    if (!endsAt) return;
    const t = setInterval(() => {
      tick((x) => x + 1);
      if (Date.now() >= endsAt) { fadeOutAndPause(player); finish(); }
    }, 15_000);
    return () => clearInterval(t);
  }, [endsAt]);
  const chooseStop = (m: number) => { setStopAfter(m); setEndsAt(m ? Date.now() + m * 60_000 : null); };

  const playPause = () => {
    if (status.playing) { wantPlay.current = false; player.pause(); return; }
    if (done) { if (stopAfter) setEndsAt(Date.now() + stopAfter * 60_000); go(0); return; }
    wantPlay.current = true;
    if (stopAfter && !endsAt) setEndsAt(Date.now() + stopAfter * 60_000);
    player.play();
  };

  const ctl = (icon: 'play-skip-back' | 'play-skip-forward' | 'play' | 'pause', onPress: () => void, big?: boolean) => (
    <Tap onPress={onPress} label={icon} style={{ width: big ? 88 : 60, height: big ? 88 : 60, borderRadius: 44, backgroundColor: big ? c.accent : c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', marginHorizontal: 14 }}>
      <Ionicons name={icon} size={big ? 38 : 24} color={big ? c.accentText : c.text} style={{ marginLeft: icon === 'play' ? 4 : 0 }} />
    </Tap>
  );
  const minsLeft = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 60_000)) : 0;

  const header = (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: c.accent, fontFamily: F.black, fontSize: 12, letterSpacing: 1.2 }}>{plist ? 'PLAYLIST' : 'LONG LISTEN'}</Text>
      {plist ? (
        <Text style={{ color: c.text, fontFamily: F.black, fontSize: 22, marginTop: 6, marginBottom: 16 }}>{plist.name}</Text>
      ) : (
        <View style={{ flexDirection: 'row', marginTop: 12, marginBottom: 16 }}>
          <Chip label="Songs only" icon="musical-notes" active={mode === 'songs'} onPress={() => setMode('songs')} />
          <Chip label="Stories + songs" icon="book" active={mode === 'stories'} onPress={() => setMode('stories')} />
        </View>
      )}
      {current ? (
        <>
          <PictureFrame pictures={(() => { const st = getStory(current.storyId); const h = st && storyHeroImage(st); return h ? [h] : []; })()} index={0} width={Math.min(width, 640) - 40} story={getStory(current.storyId)} />
          {listen.canChange ? (
            <View style={{ marginTop: 14 }}>
              <ViewSwitch hasWords={false} value={listen.on ? 'listen' : 'picture'} onChange={(v) => listen.set(v === 'listen')} />
            </View>
          ) : null}
          <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 13, marginTop: 14 }}>{current.kind === 'story' ? 'Story' : 'Song'} · {Math.min(i, queue.length - 1) + 1} of {queue.length}</Text>
          <Text style={{ color: c.text, fontFamily: F.black, fontSize: 24, marginTop: 2, textAlign: 'center' }}>{current.title}</Text>
          <Progress current={status.currentTime} duration={status.duration} onSeek={(s) => player.seekTo(s)} />
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
            {ctl('play-skip-back', () => go((i - 1 + queue.length) % queue.length))}
            {ctl(status.playing ? 'pause' : 'play', playPause, true)}
            {ctl('play-skip-forward', () => go((i + 1) % queue.length))}
          </View>
          {done ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
              <Ionicons name="moon" size={18} color={c.accent} />
              <Text style={{ color: c.accent, fontFamily: F.heavy, fontSize: 16, marginLeft: 8 }}>{isEvening() ? "That's all for tonight. Goodnight!" : "That's the whole list. Well done!"}</Text>
            </View>
          ) : null}

          <Text style={{ color: c.dim, fontFamily: F.bold, fontSize: 13, marginTop: 22, marginBottom: 8 }}>
            {stopAfter ? (endsAt ? `Stops in about ${minsLeft} min, with a gentle fade` : `Will stop ${stopAfter} min after you press play`) : 'Plays the whole list'}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 4 }}>
            {STOP_OPTIONS.map((m) => (
              <Chip key={m} label={m ? `Stop after ${m} min` : 'Whole list'} icon={m ? 'timer-outline' : 'infinite'} active={stopAfter === m} onPress={() => chooseStop(m)} />
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: 8, marginTop: 10, marginBottom: 18 }}>
            <Chip label={loop ? 'Keep going: on' : 'Keep going: off'} icon="repeat" active={loop} onPress={() => setLoop(!loop)} />
            <Chip label="Lights out" icon="moon-outline" onPress={() => setDark(true)} />
          </View>
          {current.kind === 'song' && current.lyrics?.length ? (
            <View style={{ alignSelf: 'stretch', marginBottom: 18 }}>
              <LyricsSection key={current.key} lyrics={current.lyrics} width={Math.min(width, 640) - 40} current={status.currentTime} duration={status.duration} follow={status.duration > 0} />
            </View>
          ) : null}
        </>
      ) : (
        <View style={{ padding: 24 }}><P dim>The recordings for this list are on their way.</P></View>
      )}
    </View>
  );

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={header}
        data={queue}
        keyExtractor={(g) => g.key}
        renderItem={({ item, index }) => (
          <Tap onPress={() => go(index)} label={item.title} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
            <Cover story={getStory(item.storyId)} width={52} height={52} radius={14} iconScale={0.45} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text numberOfLines={1} style={{ color: index === i ? c.accent : c.text, fontFamily: F.heavy, fontSize: 16 }}>{item.title}</Text>
              <Text style={{ color: c.dim, fontFamily: F.semibold, fontSize: 12 }}>{item.kind === 'story' ? 'Story' : 'Song'}</Text>
            </View>
            {index === i && status.playing ? <Ionicons name="volume-medium" size={20} color={c.accent} /> : null}
          </Tap>
        )}
      />
      <LightsOut visible={dark} playing={status.playing} title={current?.title} onToggle={playPause} onClose={() => setDark(false)} />
    </Screen>
  );
}
