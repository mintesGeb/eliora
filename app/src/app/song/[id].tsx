import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { LyricsSection } from '@/audio/Lyrics';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getSong, isPlayable, picturesFor, storyForSong } from '@/content/registry';
import { sampleLimit } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { useSharedRecord } from '@/state/sharedRecord';
import { useParentCheck } from '@/ui/ParentCheck';
import { Button, F, Heading, P, Panel, Screen, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';

/** A story's song, audio only, with the same still pictures; Show lyrics at the bottom opens the words, following along. */
export default function SongScreen() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const song = getSong(id);
  const { record } = useSharedRecord();
  const { openOutside } = useParentCheck();
  const { c } = useTheme();
  const kid = useKidMode();
  const { width } = useWindowDimensions();
  const [pos, setPos] = useState({ t: 0, d: 0 });
  if (!song || !isPlayable(song.release)) return <Screen style={{ padding: 16 }}><P>This song is on its way.</P></Screen>;
  const story = storyForSong(song);

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 96, paddingBottom: 48, maxWidth: 640, width: '100%', alignSelf: 'center' }}>
        <PicturePlayer
          source={song.audio ?? null}
          pictures={picturesFor(song.storyId)}
          story={story}
          sampleSeconds={sampleLimit(song.release)}
          title={song.title}
          subtitle={[song.subtitle && `“${song.subtitle}”`, story && `Song for ${story.title}`].filter(Boolean).join(' · ') || undefined}
          missingAudioNote="The recording is coming soon. Sing it together from the words."
          onStart={() => record({ itemId: song.id, kind: 'song', how: 'sang' })}
          resumeId={song.id}
          onProgress={(t, d) => setPos({ t, d })}
        />
        {story && !kid.enabled ? <View style={{ marginTop: 16 }}><Button icon="book" label={`The story: ${story.title}`} onPress={() => router.push(`/story/${story.id}`)} /></View> : null}
        {story ? <View style={{ marginTop: 10 }}><Button kind="ghost" icon="tv-outline" label="Show it on the big screen" onPress={() => router.push(`/tv/${story.id}?song=1`)} /></View> : null}
        {song.lyrics?.length ? <LyricsSection lyrics={song.lyrics} width={Math.min(width, 640) - 40} current={pos.t} duration={pos.d} follow={!!song.audio && pos.d > 0} /> : null}
      </ScrollView>
    </Screen>
  );
}
