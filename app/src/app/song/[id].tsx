import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getSong, isPlayable, picturesFor, storyForSong } from '@/content/registry';
import { sampleLimit } from '@/content/types';
import { useKidMode } from '@/state/kidMode';
import { useSharedRecord } from '@/state/sharedRecord';
import { useParentCheck } from '@/ui/ParentCheck';
import { Button, F, Heading, P, Panel, Screen, useTheme } from '@/ui/theme';
import { useReleases } from '@/state/admin';

/** A story's song, audio only, with the same still pictures. Lyrics below for singing along. */
export default function SongScreen() {
  useReleases();
  const { id } = useLocalSearchParams<{ id: string }>();
  const song = getSong(id);
  const { record } = useSharedRecord();
  const { openOutside } = useParentCheck();
  const { c } = useTheme();
  const kid = useKidMode();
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
          missingAudioNote="The recording is coming soon. Sing it together from the words below."
          onStart={() => record({ itemId: song.id, kind: 'song', how: 'sang' })}
          resumeId={song.id}
        />
        {song.lyrics ? (
          <Panel style={{ marginTop: 24 }}>
            <Heading>Sing along</Heading>
            {song.lyrics.map((v, i) => <Text key={i} style={{ color: c.text, fontFamily: F.semibold, fontSize: 18, lineHeight: 27, marginTop: 12 }}>{v}</Text>)}
          </Panel>
        ) : null}
        {story && !kid.enabled ? <View style={{ marginTop: 16 }}><Button icon="book" label={`The story: ${story.title}`} onPress={() => router.push(`/story/${story.id}`)} /></View> : null}
        {story ? <View style={{ marginTop: 10 }}><Button kind="ghost" icon="tv-outline" label="Show it on the big screen" onPress={() => router.push(`/tv/${story.id}?song=1`)} /></View> : null}
      </ScrollView>
    </Screen>
  );
}
