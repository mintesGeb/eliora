import { Ionicons } from '@expo/vector-icons';
import { useOnlyOnePlaying } from '@/audio/nowPlaying';
import { useAudioPlayer, useAudioPlayerStatus, type AudioSource } from 'expo-audio';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { configureAudio, Progress } from '@/audio/PicturePlayer';
import { getStory, isPlayable, narrationPictures, picturesAreBookArt, picturesFor, songsForStory } from '@/content/registry';
import { driftTransform, useDrift } from '@/audio/PictureFrame';
import { sampleLimit } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { useParentCheck } from '@/ui/ParentCheck';
import { Cover } from '@/ui/cards';
import { F } from '@/ui/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const INK = '#F6EFE2';
const GOLD = '#F4C25B';

/**
 * Big screen (TV picture mode): the story's still pictures, as large as the screen allows, with
 * the audio. Families send it to the TV with the phone's own screen mirroring (AirPlay on iPhone,
 * Cast / Smart View on Android). Controls fade away after a few seconds; tap to bring them back.
 * Still pictures only, never video. The YouTube video stays one tap away for families who want it.
 * /tv/<storyId>          story narration
 * /tv/<storyId>?song=1   the story's song
 */
export default function BigScreen() {
  const { id, song: songParam } = useLocalSearchParams<{ id: string; song?: string }>();
  const story = getStory(id);
  const song = story ? songsForStory(story)[0] : undefined;
  const isSong = songParam === '1';
  const source = isSong ? song?.audio ?? null : story?.narration ?? null;
  const sample = story ? (isSong && song ? sampleLimit(song.release) : sampleLimit(story.release)) : null;
  // Grandpa's narration: porch while he talks with the kids, book pages during the Bible story.
  const told = story && !isSong && story.narration ? narrationPictures(story.id) : null;
  const pictures = told ? told.pictures : story ? picturesFor(story.id) : [];
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { openOutside } = useParentCheck();
  const kid = useKidMode();
  const player = useAudioPlayer((source ?? null) as AudioSource);
  const status = useAudioPlayerStatus(player);
  useOnlyOnePlaying(player, status.playing);
  const [help, setHelp] = useState(true);
  const [manual, setManual] = useState(0); // picture shown when there is no recording
  const [showControls, setShowControls] = useState(true);
  const fade = useRef(new Animated.Value(1)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { configureAudio(); }, []);
  // Fetch every picture ahead, so changing pictures never waits on the network.
  useEffect(() => {
    pictures.forEach((p) => { const uri = (p as { uri?: string })?.uri; if (uri && /^https?:/.test(uri)) Image.prefetch(uri).catch(() => {}); });
  }, [story?.id]);
  const [shown, setShown] = useState(0); // last picture that finished loading
  const moving = !!story && picturesAreBookArt(story.id);
  const wake = () => {
    setShowControls(true);
    Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: Platform.OS !== 'web' }).start();
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 600, useNativeDriver: Platform.OS !== 'web' }).start(() => setShowControls(false));
    }, 4000);
  };
  const hide = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: Platform.OS !== 'web' }).start(() => setShowControls(false));
  };
  /** A tap on the picture shows the controls, or hides them if they're showing. */
  const tapPicture = () => (showControls ? hide() : wake());
  useEffect(() => { if (status.playing) wake(); }, [status.playing]);
  useEffect(() => { if (sample && status.playing && status.currentTime >= sample) player.pause(); }, [status.currentTime]);

  const turn = (d: number) => { setManual((m) => Math.max(0, Math.min(pictures.length - 1, m + d))); wake(); };
  useEffect(() => {
    if (Platform.OS !== 'web' || source) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight' || e.key === ' ') turn(1); if (e.key === 'ArrowLeft') turn(-1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [source, pictures.length]);

  // With a recording the pictures follow the audio; without one, the grown-up turns them.
  const page = !source
    ? Math.min(manual, Math.max(0, pictures.length - 1))
    : pictures.length && status.duration > 0
      ? (told ? told.pageAt(status.currentTime / status.duration) : Math.min(pictures.length - 1, Math.floor((status.currentTime / status.duration) * pictures.length)))
      : 0;
  const drift = useDrift(moving, page);

  if (!story || !isPlayable(story.release)) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={{ color: INK, fontFamily: F.bold, fontSize: 18 }}>This story is on its way.</Text>
      </View>
    );
  }

  const toggle = () => {
    if (!source) return;
    if (status.playing) player.pause();
    else { if (status.didJustFinish) player.seekTo(0); player.play(); }
    wake();
  };
  const title = isSong && song ? song.title : story.title;
  const youtube = isSong ? song?.youtubeUrl : story.youtubeUrl;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Pressable style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onPress={tapPicture} accessibilityLabel={showControls ? 'Hide controls' : 'Show controls'}>
        {pictures.length ? (
          <View style={{ width, height }}>
            {/* The picture already on screen stays underneath until the next one has loaded. */}
            {shown !== page && pictures[shown] ? <Image source={pictures[shown]} style={{ position: 'absolute', width, height }} resizeMode="contain" /> : null}
            <Animated.Image key={page} source={pictures[page]} onLoad={() => setShown(page)} style={{ position: 'absolute', width, height, transform: moving ? driftTransform(drift, page, width) : [] }} resizeMode="contain" accessibilityLabel={`${story.title}, picture ${page + 1}`} />
          </View>
        ) : (
          <Cover story={story} width={Math.min(width, height * 1.5)} height={Math.min(height, width / 1.5)} radius={0} iconScale={0.3} />
        )}
      </Pressable>

      {showControls ? (
        <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, opacity: fade }} pointerEvents="box-none">
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top + 8, paddingBottom: 14, paddingLeft: Math.max(insets.left, 16), paddingRight: Math.max(insets.right, 20), flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)' }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back to phone" onPress={() => { player.pause(); router.back(); }} style={{ flexDirection: 'row', alignItems: 'center', padding: 8 }}>
              <Ionicons name="phone-portrait-outline" size={20} color={INK} />
              <Text style={{ color: INK, fontFamily: F.bold, fontSize: 15, marginLeft: 8 }}>Back to phone</Text>
            </Pressable>
            <Text numberOfLines={1} style={{ flex: 1, color: INK, fontFamily: F.black, fontSize: 18, textAlign: 'right' }}>{title}</Text>
          </View>
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 24, paddingBottom: Math.max(insets.bottom, 12) + 12, paddingTop: 12, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center' }}>
            {source ? (
              <>
                <View style={{ width: '100%', maxWidth: 900 }}><Progress current={status.currentTime} duration={status.duration} onSeek={(s) => player.seekTo(s)} /></View>
                <Pressable accessibilityRole="button" accessibilityLabel={status.playing ? 'Pause' : 'Play'} onPress={toggle}
                  style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
                  <Ionicons name={status.playing ? 'pause' : 'play'} size={34} color="#2A1A00" style={{ marginLeft: status.playing ? 0 : 4 }} />
                </Pressable>
              </>
            ) : (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 28 }}>
                  <Pressable accessibilityRole="button" accessibilityLabel="Previous picture" onPress={() => turn(-1)} disabled={page === 0}
                    style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: page === 0 ? '#444' : GOLD, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="chevron-back" size={32} color="#2A1A00" />
                  </Pressable>
                  <Text style={{ color: INK, fontFamily: F.black, fontSize: 18, minWidth: 70, textAlign: 'center' }}>{pictures.length ? `${page + 1} / ${pictures.length}` : ''}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Next picture" onPress={() => turn(1)} disabled={page >= pictures.length - 1}
                    style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: page >= pictures.length - 1 ? '#444' : GOLD, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="chevron-forward" size={32} color="#2A1A00" />
                  </Pressable>
                </View>
                <Text style={{ color: INK, fontFamily: F.bold, marginTop: 10, textAlign: 'center' }}>No recording yet: read the story aloud and turn the pictures.</Text>
              </>
            )}
          </View>
        </Animated.View>
      ) : null}

      {help ? (
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(7,9,28,0.92)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View style={{ maxWidth: 460, width: '100%' }}>
            <Ionicons name="tv-outline" size={40} color={GOLD} />
            <Text style={{ color: INK, fontFamily: F.black, fontSize: 26, marginTop: 10 }}>Show it on your TV</Text>
            <Text style={{ color: INK, fontFamily: F.semibold, fontSize: 16, lineHeight: 24, marginTop: 10 }}>
              Pictures fill the screen while the story plays. To put it on the TV, mirror your phone's screen:
            </Text>
            <Text style={{ color: INK, fontFamily: F.semibold, fontSize: 15, lineHeight: 23, marginTop: 10 }}>• iPhone or iPad: open Control Center, tap Screen Mirroring, choose your TV.</Text>
            <Text style={{ color: INK, fontFamily: F.semibold, fontSize: 15, lineHeight: 23, marginTop: 6 }}>• Android: open Quick Settings, tap Cast, Smart View or Screen Cast, choose your TV.</Text>
            <Text style={{ color: '#9C9BBE', fontFamily: F.semibold, fontSize: 14, lineHeight: 21, marginTop: 10 }}>Turn your phone sideways for the biggest pictures.</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Start" onPress={() => { setHelp(false); toggle(); }}
              style={{ marginTop: 22, height: 56, borderRadius: 28, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#2A1A00', fontFamily: F.black, fontSize: 17 }}>{source ? 'Start' : 'Show the pictures'}</Text>
            </Pressable>
            {youtube && !kid.enabled ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Watch the video on YouTube instead" onPress={() => openOutside(youtube, 'YouTube')} style={{ marginTop: 14, alignItems: 'center', padding: 8 }}>
                <Text style={{ color: '#9C9BBE', fontFamily: F.bold, fontSize: 15, textDecorationLine: 'underline' }}>Prefer the video? Watch it on YouTube</Text>
              </Pressable>
            ) : null}
            <Pressable accessibilityRole="button" accessibilityLabel="Back to phone" onPress={() => router.back()} style={{ marginTop: 4, alignItems: 'center', padding: 8 }}>
              <Text style={{ color: '#9C9BBE', fontFamily: F.bold, fontSize: 15 }}>Back</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
