import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView } from 'react-native';
import { PicturePlayer } from '@/audio/PicturePlayer';
import { getSong, picturesFor, storyForSong } from '@/content/registry';
import { useSharedRecord } from '@/state/sharedRecord';
import { useParentCheck } from '@/ui/ParentCheck';
import { BigButton, H, P, Screen } from '@/ui/theme';

/** A story's song, audio only, with the same still pictures. Lyrics below for singing along. */
export default function SongScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const song = getSong(id);
  const { record } = useSharedRecord();
  const { openOutside } = useParentCheck();
  if (!song) return <Screen><P>Song not found.</P></Screen>;
  const story = storyForSong(song);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Song' }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <PicturePlayer
          source={song.audio ?? null}
          pictures={picturesFor(song.storyId)}
          title={song.title}
          subtitle={[song.subtitle && `“${song.subtitle}”`, story && `Song for ${story.title}`].filter(Boolean).join(' · ') || undefined}
          onStart={() => record({ itemId: song.id, kind: 'song', how: 'sang' })}
        />
        {story ? <BigButton label={`📖 Back to the story: ${story.title}`} onPress={() => router.push(`/story/${story.id}`)} /> : null}
        {song.youtubeUrl ? <BigButton label="📺 Watch the song on TV" onPress={() => openOutside(song.youtubeUrl, 'YouTube')} /> : null}
        {song.lyrics ? (
          <>
            <H>Sing along</H>
            {song.lyrics.map((v, i) => <P key={i} size={18}>{v + '\n'}</P>)}
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
